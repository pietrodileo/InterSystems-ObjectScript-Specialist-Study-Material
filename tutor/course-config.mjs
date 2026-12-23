export const courseConfigs = Object.freeze({
  objectscript: Object.freeze({
    id: 'objectscript',
    brandName: 'ObjectScript',
    specialization: 'Specialist',
    brandLabel: 'ObjectScript | Specialist',
    selectorLabel: 'InterSystems ObjectScript Specialist',
    title: 'InterSystems ObjectScript Specialist',
    documentTitle: 'ObjectScript Specialist Certification Tutor',
    certificationUrl: 'https://www.intersystems.com/certifications/intersystems-objectscript-specialist/',
    storageKey: 'objectscript-tutor-v1',
    profileStorageKey: 'objectscript-tutor-profile-v1',
    caseDraftStorageKey: 'objectscript-case-draft',
    backupFormat: 'objectscript-certification-tutor-progress',
  }),
  'iris-dev': Object.freeze({
    id: 'iris-dev',
    brandName: 'IRIS',
    specialization: 'Development Professional',
    brandLabel: 'IRIS | Development Professional',
    selectorLabel: 'InterSystems IRIS Development Professional',
    title: 'InterSystems IRIS Development Professional',
    documentTitle: 'IRIS Development Professional Certification Tutor',
    certificationUrl: 'https://www.intersystems.com/certifications/intersystems-iris-development-professional/',
    storageKey: 'iris-development-professional-tutor-v1',
    profileStorageKey: 'iris-development-professional-profile-v1',
    caseDraftStorageKey: 'iris-dev-case-draft',
    backupFormat: 'iris-development-professional-certification-tutor-progress',
  }),
});

export function courseContentFor(id, { objectScriptCourse, objectScriptExamples, irisCourse, reviewScenarios, objectScriptTopics }) {
  if (id === 'iris-dev') return { ...irisCourse, courseInfo: { ...courseConfigs[id], ...irisCourse.courseInfo } };
  return {
    ...objectScriptCourse,
    ...objectScriptExamples,
    reviewScenarios,
    topics: objectScriptTopics,
    courseInfo: { ...courseConfigs.objectscript, ...objectScriptCourse.courseInfo },
  };
}
