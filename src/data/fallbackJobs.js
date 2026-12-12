// The vacancies that shipped with the website. Used only when the website is not connected to the admin panel.
const posted = '2026-01-01T00:00:00.000Z'

export const FALLBACK_JOBS = [
  {
    slug: 'sales-marketing-field-job', title: 'Sales Marketing (Field Job)', department: 'Sales & Marketing', location: 'Bangkok / Phuket / Pattaya',
    jobType: 'Full-time', workMode: 'Field work', experience: '', salary: 'Salary as per experience + incentives', openings: 1, featured: true, postedAt: posted, closingDate: null, applyEmail: '',
    summary: 'Drive business growth by finding new customers in the market through online and offline channels while supporting existing clients.',
    description: '',
    responsibilities: ['Generate new leads from online and offline market channels', 'Visit prospects, present company solutions, and close opportunities', 'Build long-term customer relationships and provide post-sales support', 'Coordinate with internal teams to deliver excellent service quality', 'Maintain lead pipeline reports and weekly market activity updates'],
    requirements: ['Strong communication and negotiation skills', 'Experience in B2B sales/marketing is preferred', 'Comfortable with field visits and client meetings', 'Basic understanding of software/POS solutions is a plus', 'Motivated, target-driven, and customer-focused approach'],
    benefits: []
  },
  {
    slug: 'calling-reception-staff', title: 'Calling / Reception Staff', department: 'Customer Support', location: 'Bangkok / Pattaya (On-site)',
    jobType: 'Full-time', workMode: 'On-site', experience: '', salary: 'Salary as per experience', openings: 1, featured: false, postedAt: posted, closingDate: null, applyEmail: '',
    summary: 'Handle inbound and outbound calls, follow up with leads provided by the company, and manage customer service calls professionally.',
    description: '',
    responsibilities: ['Take follow-up calls with leads and customers provided by the company', 'Manage incoming calls and respond to customer service queries', 'Maintain accurate records of calls, leads, and follow-up status', 'Coordinate with sales and support teams on customer requirements', 'Provide a polite and professional first point of contact for the company'],
    requirements: ['Good communication skills in English and Thai', 'Prior experience in telecalling, reception, or customer support is a plus', 'Comfortable handling a high volume of calls daily', 'Well-organized with good follow-up and record-keeping habits', 'Friendly, patient, and customer-focused attitude'],
    benefits: []
  },
  {
    slug: 'android-ios-developer', title: 'Android / iOS Developer', department: 'Engineering', location: 'Thailand (On-site / Hybrid based on project)',
    jobType: 'Full-time', workMode: 'Hybrid', experience: '', salary: 'Salary as per experience', openings: 1, featured: false, postedAt: posted, closingDate: null, applyEmail: '',
    summary: 'Build and maintain mobile applications for business operations, POS integrations, and customer-facing digital solutions.',
    description: '',
    responsibilities: ['Develop, test, and deploy Android and/or iOS applications', 'Integrate mobile apps with APIs, cloud services, and backend systems', 'Optimize app performance, reliability, and UX', 'Collaborate with product, design, and QA teams', 'Troubleshoot production issues and release updates regularly'],
    requirements: ['Hands-on app development experience in Android or iOS', 'Strong understanding of API integration and mobile app architecture', 'Knowledge of version control tools and collaborative workflows', 'Ability to write clean, maintainable, and scalable code', 'Experience with POS, payment, or business apps is a plus'],
    benefits: []
  }
]
