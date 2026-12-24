const sans = 'Arial, Helvetica, sans-serif'
const serif = 'Georgia, "Times New Roman", serif'
const brand = '"Bricolage Grotesque Variable", system-ui, sans-serif'

// first: section types moved to the top. side: section types placed in the side column.
export const templates = [
  { id: 'modern', name: 'Modern Professional', note: 'Accent headings, clear hierarchy', font: brand, color: '#5533c7', head: 'rule' },
  { id: 'ats', name: 'ATS-Friendly', note: 'Plain single column for screening software', font: sans, color: '#111111', head: 'rule' },
  { id: 'minimal', name: 'Minimal Clean', note: 'Open spacing, no rules', font: sans, color: '#475569', head: 'plain' },
  { id: 'corporate', name: 'Corporate', note: 'Navy header band', font: sans, color: '#17365d', head: 'fill', header: 'band' },
  { id: 'executive', name: 'Executive', note: 'Centred serif, experience first', font: serif, color: '#3f2a1d', head: 'rule', header: 'center', first: ['summary', 'experience', 'achievements'] },
  { id: 'creative', name: 'Creative', note: 'Two columns with colour', font: brand, color: '#be185d', head: 'bar', header: 'band', side: ['skills', 'languages', 'certifications'] },
  { id: 'fresher', name: 'Fresher', note: 'Education and projects lead', font: sans, color: '#0f766e', head: 'bar', first: ['summary', 'education', 'skills', 'projects', 'internships'] },
  { id: 'experienced', name: 'Experienced Professional', note: 'Work history leads', font: serif, color: '#1e3a5f', head: 'bar', first: ['summary', 'experience', 'skills'] },
  { id: 'technical', name: 'Technical / IT', note: 'Skills and projects first, side column', font: sans, color: '#075985', head: 'rule', side: ['education', 'certifications', 'languages'], first: ['summary', 'skills', 'projects'] },
  { id: 'academic', name: 'Academic', note: 'Serif, education first', font: serif, color: '#111111', head: 'plain', header: 'center', first: ['summary', 'education', 'certifications', 'achievements'] },
]

export const kinds = {
  summary: 'Professional Summary', education: 'Education', experience: 'Work Experience', skills: 'Technical Skills',
  projects: 'Projects', certifications: 'Certifications', achievements: 'Achievements', languages: 'Languages',
  internships: 'Internships', custom: 'Custom Section',
}
export const textKinds = ['summary', 'skills', 'achievements', 'languages', 'custom']

const entry = (title, sub, date, text = '') => ({ title, sub, date, text })
const sample = (type, text, items = []) => ({ id: type, type, title: kinds[type], text, items })

// Used only for the template previews. Never saved to a resume.
export const sampleResume = {
  name: 'Your Name', targetRole: 'Software Developer', email: 'you@example.com', phone: '90000 00000', location: 'Your city',
  sections: [
    sample('summary', 'Computer applications student who builds web apps with Python and React and enjoys solving practical problems.'),
    sample('education', '', [entry('MCA', 'Your College', '2025 to 2027'), entry('BCA', 'Your University', '2022 to 2025')]),
    sample('experience', '', [entry('Web Developer', 'Example Company', '2025', 'Built and tested features for a student portal.')]),
    sample('skills', 'Python, JavaScript, React, SQL, MongoDB, Git'),
    sample('projects', '', [entry('Library Manager', 'Flask, MongoDB', '2025', 'Tracks book loans and sends due date reminders.')]),
    sample('certifications', '', [entry('Python Basics', 'Example Institute', '2024')]),
    sample('languages', 'English, Hindi'),
  ],
}
