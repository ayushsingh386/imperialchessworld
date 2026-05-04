export default {
  name: 'hero',
  title: 'Hero Section',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string' },
    { name: 'subtitle', title: 'Subtitle', type: 'text' },
    { name: 'primaryButtonText', title: 'Primary Button Text', type: 'string' },
    { name: 'primaryButtonLink', title: 'Primary Button Link', type: 'string' },
    { name: 'secondaryButtonText', title: 'Secondary Button Text', type: 'string' },
    { name: 'secondaryButtonLink', title: 'Secondary Button Link', type: 'string' },
    { name: 'image', title: 'Hero Image', type: 'image' },
  ]
}
