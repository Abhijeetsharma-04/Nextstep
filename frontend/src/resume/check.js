const roleSkills = {
  software: 'Python, Data Structures, SQL, Git', frontend: 'JavaScript, React, HTML, CSS, Git',
  backend: 'Python, REST APIs, SQL, Git', 'full stack': 'JavaScript, React, REST APIs, SQL',
  mobile: 'Kotlin, Flutter, REST APIs, Git', 'data analyst': 'SQL, Excel, Statistics, Power BI',
  'data scientist': 'Python, Statistics, Machine Learning, SQL', 'machine learning': 'Python, Machine Learning, Statistics, Git',
}
const has = (s) => s.text?.trim() || s.items?.some((i) => i.title.trim())

// A completeness checklist, not an ATS score.
export function checkResume(data) {
  const get = (type) => data.sections.filter((s) => s.type === type && has(s))
  const summary = get('summary')[0]?.text.trim() || ''
  const skills = get('skills').map((s) => s.text).join(',').toLowerCase()
  const listed = new Set(skills.split(/[,\n]/).map((s) => s.trim()))
  const role = Object.keys(roleSkills).find((k) => data.targetRole.toLowerCase().includes(k))
  const checks = [
    [data.name.trim() && data.email.trim() && data.phone.trim(), 'Add your name, email and phone number.'],
    [data.targetRole.trim(), 'Add a target role.'],
    [data.linkedin.trim() || data.github.trim(), 'Add a LinkedIn or GitHub link.'],
    [summary.length >= 80 && summary.length <= 600, 'Write a summary of 2–4 sentences (80–600 characters): your course, strongest skills and goal.'],
    [get('education').length, 'Add your education.'],
    [listed.size >= 5, 'List at least 5 skills, separated by commas.'],
    [get('projects').length, 'Add at least one project.'],
    [get('experience').length || get('internships').length || get('achievements').length, 'Add an internship, work experience or achievement.'],
    [data.sections.every((s) => !s.items || s.items.every((i) => !i.title.trim() || i.text.trim() || ['education', 'certifications'].includes(s.type))), 'Describe what you did in each project and job.'],
    [!['creative', 'technical'].includes(data.template), 'For screening software, a single-column template such as ATS-Friendly is safer than two columns.'],
  ]
  return {
    percent: Math.round((checks.filter(([ok]) => ok).length / checks.length) * 100),
    tips: checks.filter(([ok]) => !ok).map(([, tip]) => tip),
    skills: role ? roleSkills[role].split(', ').filter((s) => !listed.has(s.toLowerCase())) : [],
  }
}
