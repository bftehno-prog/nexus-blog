'use client'

import { useState } from 'react'
import { FileText, ArrowLeft, Plus, Trash2, Download, Loader2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import Link from 'next/link'

interface Experience {
  id: string
  company: string
  position: string
  startDate: string
  endDate: string
  description: string
}

interface Education {
  id: string
  institution: string
  degree: string
  field: string
  startDate: string
  endDate: string
}

interface Skill {
  id: string
  name: string
  level: number
}

export default function CVGeneratorPage() {
  const [loading, setLoading] = useState(false)
  
  // Personal Info
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [website, setWebsite] = useState('')
  const [summary, setSummary] = useState('')
  
  // Experience
  const [experiences, setExperiences] = useState<Experience[]>([])
  
  // Education
  const [education, setEducation] = useState<Education[]>([])
  
  // Skills
  const [skills, setSkills] = useState<Skill[]>([])
  const [newSkill, setNewSkill] = useState('')

  const addExperience = () => {
    setExperiences([...experiences, {
      id: Date.now().toString(),
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      description: ''
    }])
  }

  const updateExperience = (id: string, field: keyof Experience, value: string) => {
    setExperiences(experiences.map(exp => 
      exp.id === id ? { ...exp, [field]: value } : exp
    ))
  }

  const removeExperience = (id: string) => {
    setExperiences(experiences.filter(exp => exp.id !== id))
  }

  const addEducation = () => {
    setEducation([...education, {
      id: Date.now().toString(),
      institution: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: ''
    }])
  }

  const updateEducation = (id: string, field: keyof Education, value: string) => {
    setEducation(edu => edu.map(e => 
      e.id === id ? { ...e, [field]: value } : e
    ))
  }

  const removeEducation = (id: string) => {
    setEducation(education.filter(e => e.id !== id))
  }

  const addSkill = () => {
    if (newSkill.trim()) {
      setSkills([...skills, {
        id: Date.now().toString(),
        name: newSkill.trim(),
        level: 80
      }])
      setNewSkill('')
    }
  }

  const removeSkill = (id: string) => {
    setSkills(skills.filter(s => s.id !== id))
  }

  const updateSkillLevel = (id: string, level: number) => {
    setSkills(skills.map(s => 
      s.id === id ? { ...s, level } : s
    ))
  }

  const handleGenerate = async () => {
    if (!fullName.trim()) {
      toast.error('Введите ваше имя')
      return
    }
    if (!email.trim()) {
      toast.error('Введите email')
      return
    }

    setLoading(true)
    
    try {
      const response = await fetch('/api/cv/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personalInfo: { fullName, email, phone, location, website, summary },
          experiences,
          education,
          skills
        })
      })

      if (!response.ok) {
        throw new Error('Ошибка генерации')
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `CV_${fullName.replace(/\s+/g, '_')}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      toast.success('CV успешно создан!')
    } catch (error) {
      console.error(error)
      toast.error('Ошибка при создании CV')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] pt-20 pb-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/services">
              <Button variant="ghost" size="sm" className="text-[var(--fg-muted)]">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Назад
              </Button>
            </Link>
            <h1 className="font-display text-2xl font-bold flex items-center gap-2">
              <FileText className="h-6 w-6 text-cyan-400" />
              CV Генератор
            </h1>
          </div>
          <Badge variant="outline" className="border-cyan-500 text-cyan-400">
            PRO
          </Badge>
        </div>

        <div className="space-y-6">
          {/* Personal Info */}
          <Card className="card-cyber border-cyan-500/30">
            <CardContent className="p-6 space-y-4">
              <h2 className="font-display font-bold text-lg flex items-center gap-2">
                Личная информация
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Полное имя *</Label>
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Иван Иванов"
                  />
                </div>
                <div>
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ivan@example.com"
                  />
                </div>
                <div>
                  <Label>Телефон</Label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 (999) 123-45-67"
                  />
                </div>
                <div>
                  <Label>Город</Label>
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Москва"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Веб-сайт / LinkedIn</Label>
                  <Input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://linkedin.com/in/ivanov"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>О себе</Label>
                  <Textarea
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Краткое описание вашего опыта и навыков..."
                    rows={4}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Experience */}
          <Card className="card-cyber border-cyan-500/30">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg">Опыт работы</h2>
                <Button onClick={addExperience} variant="outline" size="sm" className="border-cyan-500 text-cyan-400">
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить
                </Button>
              </div>
              
              {experiences.length === 0 ? (
                <p className="text-[var(--fg-muted)] text-center py-8">
                  Нажмите "Добавить" чтобы добавить опыт работы
                </p>
              ) : (
                <div className="space-y-4">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="p-4 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)]">
                      <div className="flex justify-end mb-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeExperience(exp.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Input
                          value={exp.company}
                          onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                          placeholder="Компания"
                        />
                        <Input
                          value={exp.position}
                          onChange={(e) => updateExperience(exp.id, 'position', e.target.value)}
                          placeholder="Должность"
                        />
                        <Input
                          type="month"
                          value={exp.startDate}
                          onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                          placeholder="Начало"
                        />
                        <Input
                          type="month"
                          value={exp.endDate}
                          onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                          placeholder="Конец (или 'по настоящее время')"
                        />
                        <div className="md:col-span-2">
                          <Textarea
                            value={exp.description}
                            onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                            placeholder="Описание обязанностей и достижений..."
                            rows={3}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Education */}
          <Card className="card-cyber border-cyan-500/30">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg">Образование</h2>
                <Button onClick={addEducation} variant="outline" size="sm" className="border-cyan-500 text-cyan-400">
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить
                </Button>
              </div>
              
              {education.length === 0 ? (
                <p className="text-[var(--fg-muted)] text-center py-8">
                  Нажмите "Добавить" чтобы добавить образование
                </p>
              ) : (
                <div className="space-y-4">
                  {education.map((edu) => (
                    <div key={edu.id} className="p-4 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)]">
                      <div className="flex justify-end mb-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeEducation(edu.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Input
                          value={edu.institution}
                          onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                          placeholder="Учебное заведение"
                        />
                        <Input
                          value={edu.degree}
                          onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                          placeholder="Степень (Бакалавр, Магистр)"
                        />
                        <Input
                          value={edu.field}
                          onChange={(e) => updateEducation(edu.id, 'field', e.target.value)}
                          placeholder="Специальность"
                        />
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            value={edu.startDate}
                            onChange={(e) => updateEducation(edu.id, 'startDate', e.target.value)}
                            placeholder="Год начала"
                            className="flex-1"
                          />
                          <Input
                            type="number"
                            value={edu.endDate}
                            onChange={(e) => updateEducation(edu.id, 'endDate', e.target.value)}
                            placeholder="Год окончания"
                            className="flex-1"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Skills */}
          <Card className="card-cyber border-cyan-500/30">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg">Навыки</h2>
              </div>
              
              <div className="flex gap-2">
                <Input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Введите навык и нажмите Enter"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addSkill()
                    }
                  }}
                />
                <Button onClick={addSkill} variant="outline" className="border-cyan-500 text-cyan-400">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30"
                    >
                      <span className="text-sm">{skill.name}</span>
                      <button
                        onClick={() => removeSkill(skill.id)}
                        className="text-cyan-400 hover:text-red-400"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-black py-6 text-lg"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Генерация...
              </>
            ) : (
              <>
                <Download className="h-5 w-5 mr-2" />
                Скачать CV (PDF)
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
