export default {
  name: 'course',
  title: 'Course',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string' },
    { name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title' } },
    { name: 'ageRange', title: 'Age Range', type: 'string' },
    { name: 'tagline', title: 'Tagline', type: 'string' },
    { name: 'duration', title: 'Duration', type: 'string' },
    { name: 'description', title: 'Description', type: 'text' },
    { name: 'highlights', title: 'Highlights', type: 'array', of: [{ type: 'string' }] },
    { name: 'avatar', title: 'Avatar', type: 'image' },
    {
      name: 'curriculum',
      title: 'Curriculum',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'curriculumItem',
          fields: [
            { name: 'title', title: 'Title', type: 'string' },
            { name: 'details', title: 'Details', type: 'text' },
          ]
        }
      ]
    },
  ]
}
