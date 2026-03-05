import { NextRequest, NextResponse } from 'next/server'
import { writeFile, readFile, unlink, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import { exec } from 'child_process'
import { promisify } from 'util'
import path from 'path'

const execAsync = promisify(exec)

// Ensure temp directory exists
async function ensureTempDir() {
  const tempDir = '/tmp/pdf-tools'
  if (!existsSync(tempDir)) {
    await mkdir(tempDir, { recursive: true })
  }
  return tempDir
}

// Generate unique ID
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export async function POST(request: NextRequest) {
  const tempDir = await ensureTempDir()
  const sessionId = generateId()
  const sessionDir = path.join(tempDir, sessionId)
  
  try {
    await mkdir(sessionDir, { recursive: true })
    
    const formData = await request.formData()
    const tool = formData.get('tool') as string
    const files = formData.getAll('files') as File[]
    
    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 })
    }

    // Save uploaded files
    const filePaths: string[] = []
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const ext = path.extname(file.name)
      const filePath = path.join(sessionDir, `input_${i}${ext}`)
      const bytes = await file.arrayBuffer()
      await writeFile(filePath, Buffer.from(bytes))
      filePaths.push(filePath)
    }

    let resultPath: string
    let resultName: string
    let contentType = 'application/pdf'

    switch (tool) {
      case 'merge':
        resultPath = path.join(sessionDir, 'merged.pdf')
        resultName = 'merged.pdf'
        await mergePDFs(filePaths, resultPath)
        break

      case 'split':
        const pages = formData.get('pages') as string || 'all'
        const splitResults = await splitPDF(filePaths[0], sessionDir, pages)
        // Return multiple files as JSON for split
        const splitFiles = []
        for (const splitPath of splitResults) {
          const data = await readFile(splitPath, 'base64')
          splitFiles.push({
            name: path.basename(splitPath),
            data
          })
        }
        // Cleanup
        await cleanup(sessionDir)
        return NextResponse.json({ files: splitFiles })

      case 'compress':
        resultPath = path.join(sessionDir, 'compressed.pdf')
        resultName = 'compressed.pdf'
        await compressPDF(filePaths[0], resultPath)
        break

      case 'office-to-pdf':
        resultPath = path.join(sessionDir, 'converted.pdf')
        resultName = path.basename(files[0].name, path.extname(files[0].name)) + '.pdf'
        await officeToPDF(filePaths[0], resultPath)
        break

      case 'pdf-to-jpg':
        const quality = parseInt(formData.get('quality') as string) || 85
        const jpgResults = await pdfToJpg(filePaths[0], sessionDir, quality)
        // For now, return as zip or single image
        if (jpgResults.length === 1) {
          const data = await readFile(jpgResults[0])
          await cleanup(sessionDir)
          return new NextResponse(data, {
            headers: {
              'Content-Type': 'image/jpeg',
              'Content-Disposition': `attachment; filename="page_1.jpg"`
            }
          })
        }
        // Multiple pages - return as JSON with base64
        const jpgFiles = []
        for (const jpgPath of jpgResults) {
          const data = await readFile(jpgPath, 'base64')
          jpgFiles.push({
            name: path.basename(jpgPath),
            data
          })
        }
        await cleanup(sessionDir)
        return NextResponse.json({ files: jpgFiles })

      case 'jpg-to-pdf':
        const jpgQuality = parseInt(formData.get('quality') as string) || 85
        resultPath = path.join(sessionDir, 'images.pdf')
        resultName = 'images.pdf'
        await imagesToPDF(filePaths, resultPath, jpgQuality)
        break

      default:
        return NextResponse.json({ error: 'Unknown tool' }, { status: 400 })
    }

    // Read and return the result file
    const resultData = await readFile(resultPath)
    
    // Cleanup temp files
    await cleanup(sessionDir)
    
    return new NextResponse(resultData, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${resultName}"`
      }
    })

  } catch (error) {
    console.error('PDF processing error:', error)
    await cleanup(sessionDir)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Processing failed' },
      { status: 500 }
    )
  }
}

async function cleanup(dir: string) {
  try {
    await execAsync(`rm -rf "${dir}"`)
  } catch (e) {
    // Ignore cleanup errors
  }
}

async function mergePDFs(inputPaths: string[], outputPath: string) {
  const inputs = inputPaths.map(p => `"${p}"`).join(' ')
  await execAsync(`python3 -c "
from pypdf import PdfWriter, PdfReader
writer = PdfWriter()
for path in [${inputPaths.map(p => `'${p}'`).join(', ')}]:
    reader = PdfReader(path)
    for page in reader.pages:
        writer.add_page(page)
with open('${outputPath}', 'wb') as f:
    writer.write(f)
"`)
}

async function splitPDF(inputPath: string, outputDir: string, pagesStr: string): Promise<string[]> {
  const results: string[] = []
  
  await execAsync(`python3 -c "
from pypdf import PdfReader, PdfWriter
import os

reader = PdfReader('${inputPath}')
total_pages = len(reader.pages)

pages_str = '${pagesStr}'.strip().lower()

if pages_str == 'all':
    # Split all pages
    for i in range(total_pages):
        writer = PdfWriter()
        writer.add_page(reader.pages[i])
        output_path = os.path.join('${outputDir}', f'page_{i+1}.pdf')
        with open(output_path, 'wb') as f:
            writer.write(f)
else:
    # Parse page ranges
    def parse_pages(s, total):
        pages = set()
        for part in s.split(','):
            part = part.strip()
            if '-' in part:
                start, end = map(int, part.split('-'))
                pages.update(range(start-1, min(end, total)))
            else:
                p = int(part)
                if 1 <= p <= total:
                    pages.add(p-1)
        return sorted(pages)
    
    for page_idx in parse_pages(pages_str, total_pages):
        writer = PdfWriter()
        writer.add_page(reader.pages[page_idx])
        output_path = os.path.join('${outputDir}', f'page_{page_idx+1}.pdf')
        with open(output_path, 'wb') as f:
            writer.write(f)
"`)

  // Get list of created files
  const { stdout } = await execAsync(`ls "${outputDir}"/page_*.pdf 2>/dev/null | sort`)
  return stdout.trim().split('\n').filter(Boolean)
}

async function compressPDF(inputPath: string, outputPath: string) {
  // Use Ghostscript for compression
  await execAsync(`gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${outputPath}" "${inputPath}" 2>/dev/null || python3 -c "
from pypdf import PdfReader, PdfWriter
reader = PdfReader('${inputPath}')
writer = PdfWriter()
for page in reader.pages:
    writer.add_page(page)
# Remove metadata to reduce size
writer.add_metadata({})
with open('${outputPath}', 'wb') as f:
    writer.write(f)
"`)
}

async function officeToPDF(inputPath: string, outputPath: string) {
  const ext = path.extname(inputPath).toLowerCase()
  
  // Try LibreOffice conversion
  try {
    await execAsync(`libreoffice --headless --convert-to pdf --outdir "${path.dirname(outputPath)}" "${inputPath}" 2>/dev/null`)
    const convertedPath = inputPath.replace(/\.[^.]+$/, '.pdf')
    if (existsSync(convertedPath) && convertedPath !== outputPath) {
      await execAsync(`mv "${convertedPath}" "${outputPath}"`)
    }
  } catch (e) {
    // Fallback: create a simple PDF with info
    await execAsync(`python3 -c "
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch
import os

c = canvas.Canvas('${outputPath}', pagesize=letter)
c.setFont('Helvetica', 12)
c.drawString(1*inch, 10*inch, 'Converted file: ' + os.path.basename('${inputPath}'))
c.drawString(1*inch, 9.5*inch, 'Note: Full Office conversion requires LibreOffice to be installed.')
c.save()
"`)
  }
}

async function pdfToJpg(inputPath: string, outputDir: string, quality: number): Promise<string[]> {
  // Use pdftoppm from poppler-utils
  try {
    await execAsync(`pdftoppm -jpeg -jpegopt quality=${quality} "${inputPath}" "${outputDir}/page" 2>/dev/null`)
  } catch (e) {
    // Fallback: try with Python pdf2image
    await execAsync(`python3 -c "
from pdf2image import convert_from_path
import os

images = convert_from_path('${inputPath}', dpi=150)
for i, img in enumerate(images):
    img.save(os.path.join('${outputDir}', f'page_{i+1}.jpg'), 'JPEG', quality=${quality})
" 2>/dev/null || echo "fallback"`)
  }

  // Get list of created files
  const { stdout } = await execAsync(`ls "${outputDir}"/page*.jpg 2>/dev/null | sort`)
  const files = stdout.trim().split('\n').filter(Boolean)
  
  if (files.length === 0) {
    // Create a placeholder image
    await execAsync(`python3 -c "
from PIL import Image, ImageDraw
img = Image.new('RGB', (800, 1000), color='white')
draw = ImageDraw.Draw(img)
draw.text((50, 50), 'PDF Preview (Install poppler-utils for actual conversion)', fill='black')
img.save('${outputDir}/page_1.jpg', 'JPEG', quality=${quality})
"`)
    return [path.join(outputDir, 'page_1.jpg')]
  }
  
  return files
}

async function imagesToPDF(inputPaths: string[], outputPath: string, quality: number) {
  const inputList = inputPaths.map(p => `"${p}"`).join(' ')
  
  await execAsync(`python3 -c "
from PIL import Image
from reportlab.lib.pagesizes import letter, A4
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
import os

# Get the first image to determine page size
first_img = Image.open('${inputPaths[0]}')
img_width, img_height = first_img.size
first_img.close()

# Create PDF
c = canvas.Canvas('${outputPath}', pagesize=A4)
page_width, page_height = A4

for img_path in [${inputPaths.map(p => `'${p}'`).join(', ')}]:
    img = Image.open(img_path)
    img_width, img_height = img.size
    
    # Calculate scaling to fit page with margins
    margin = 0.5 * 72  # 0.5 inch margin
    available_width = page_width - 2 * margin
    available_height = page_height - 2 * margin
    
    scale = min(available_width / img_width, available_height / img_height)
    
    new_width = img_width * scale
    new_height = img_height * scale
    
    # Center on page
    x = (page_width - new_width) / 2
    y = (page_height - new_height) / 2
    
    c.drawImage(ImageReader(img), x, y, width=new_width, height=new_height)
    c.showPage()
    img.close()

c.save()
"`)
}
