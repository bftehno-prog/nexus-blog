import { NextRequest, NextResponse } from 'next/server'
import { exec } from 'child_process'
import { promisify } from 'util'
import { writeFile, unlink } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'

const execAsync = promisify(exec)

interface PersonalInfo {
  fullName: string
  email: string
  phone: string
  location: string
  website: string
  summary: string
}

interface Experience {
  company: string
  position: string
  startDate: string
  endDate: string
  description: string
}

interface Education {
  institution: string
  degree: string
  field: string
  startDate: string
  endDate: string
}

interface Skill {
  name: string
  level: number
}

interface CVData {
  personalInfo: PersonalInfo
  experiences: Experience[]
  education: Education[]
  skills: Skill[]
}

export async function POST(request: NextRequest) {
  try {
    const data: CVData = await request.json()
    const { personalInfo, experiences, education, skills } = data

    // Create temporary files
    const timestamp = Date.now()
    const jsonPath = join(tmpdir(), `cv_${timestamp}.json`)
    const pdfPath = join(tmpdir(), `cv_${timestamp}.pdf`)

    // Write JSON data to temp file
    await writeFile(jsonPath, JSON.stringify(data, null, 2))

    // Generate PDF using Python script
    const scriptPath = join(process.cwd(), 'scripts', 'generate_cv.py')
    
    try {
      await execAsync(`python3 "${scriptPath}" "${jsonPath}" "${pdfPath}"`)
    } catch (execError) {
      console.error('Python script error:', execError)
      // Fallback: create a simple PDF using a different method
      return generateFallbackPDF(personalInfo, experiences, education, skills)
    }

    // Read the generated PDF
    const { readFile } = await import('fs/promises')
    const pdfBuffer = await readFile(pdfPath)

    // Cleanup temp files
    await unlink(jsonPath).catch(() => {})
    await unlink(pdfPath).catch(() => {})

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="CV_${personalInfo.fullName.replace(/\s+/g, '_')}.pdf"`
      }
    })
  } catch (error) {
    console.error('CV generation error:', error)
    return NextResponse.json(
      { error: 'Ошибка при генерации CV' },
      { status: 500 }
    )
  }
}

async function generateFallbackPDF(
  personalInfo: PersonalInfo,
  experiences: Experience[],
  education: Education[],
  skills: Skill[]
) {
  // Create a simple HTML-based PDF content
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
    h1 { color: #1a1a1a; border-bottom: 2px solid #333; padding-bottom: 10px; }
    h2 { color: #444; margin-top: 30px; border-bottom: 1px solid #ddd; padding-bottom: 5px; }
    .contact { color: #666; margin-bottom: 20px; }
    .experience, .education { margin: 15px 0; }
    .experience h3, .education h3 { margin: 5px 0; color: #333; }
    .date { color: #888; font-size: 0.9em; }
    .skills { display: flex; flex-wrap: wrap; gap: 10px; }
    .skill { background: #e0e0e0; padding: 5px 15px; border-radius: 20px; }
  </style>
</head>
<body>
  <h1>${personalInfo.fullName}</h1>
  <div class="contact">
    ${personalInfo.email} | ${personalInfo.phone} | ${personalInfo.location}
    ${personalInfo.website ? `<br>${personalInfo.website}` : ''}
  </div>
  
  ${personalInfo.summary ? `<p>${personalInfo.summary}</p>` : ''}
  
  ${experiences.length > 0 ? `
    <h2>Опыт работы</h2>
    ${experiences.map(exp => `
      <div class="experience">
        <h3>${exp.position} - ${exp.company}</h3>
        <div class="date">${exp.startDate} - ${exp.endDate || 'по настоящее время'}</div>
        <p>${exp.description}</p>
      </div>
    `).join('')}
  ` : ''}
  
  ${education.length > 0 ? `
    <h2>Образование</h2>
    ${education.map(edu => `
      <div class="education">
        <h3>${edu.degree} - ${edu.field}</h3>
        <div>${edu.institution}</div>
        <div class="date">${edu.startDate} - ${edu.endDate}</div>
      </div>
    `).join('')}
  ` : ''}
  
  ${skills.length > 0 ? `
    <h2>Навыки</h2>
    <div class="skills">
      ${skills.map(skill => `<span class="skill">${skill.name}</span>`).join('')}
    </div>
  ` : ''}
</body>
</html>
  `

  // Return HTML as downloadable file (since we can't generate PDF without proper libraries)
  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html',
      'Content-Disposition': `attachment; filename="CV_${personalInfo.fullName.replace(/\s+/g, '_')}.html"`
    }
  })
}
