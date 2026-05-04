export const schemas = `
// Course Schema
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
  ]
}

// Coach Schema
export default {
  name: 'coach',
  title: 'Coach',
  type: 'document',
  fields: [
    { name: 'name', title: 'Name', type: 'string' },
    { name: 'title', title: 'Title', type: 'string' },
    { name: 'rating', title: 'Rating', type: 'string' },
    { name: 'image', title: 'Image', type: 'image' },
  ]
}

// Testimonial Schema
export default {
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    { name: 'quote', title: 'Quote', type: 'text' },
    { name: 'who', title: 'Who', type: 'string' },
    { name: 'role', title: 'Role', type: 'string' },
  ]
}
// Hero Schema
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

// Achievement Schema
export default {
  name: 'achievement',
  title: 'Achievement',
  type: 'document',
  fields: [
    { name: 'name', title: 'Name', type: 'string' },
    { name: 'location', title: 'Location', type: 'string' },
    { name: 'title', title: 'Title', type: 'string' },
    { name: 'description', title: 'Description', type: 'text' },
  ]
}
// Team Member Schema
export default {
  name: 'teamMember',
  title: 'Team Member',
  type: 'document',
  fields: [
    { name: 'name', title: 'Name', type: 'string' },
    { name: 'role', title: 'Role', type: 'string' },
    { name: 'bio', title: 'Bio', type: 'text' },
    { name: 'avatar', title: 'Avatar', type: 'image' },
  ]
}

// Gallery Image Schema
export default {
  name: 'galleryImage',
  title: 'Gallery Image',
  type: 'document',
  fields: [
    { name: 'alt', title: 'Alt Text', type: 'string' },
    { name: 'image', title: 'Image', type: 'image' },
    { name: 'span', title: 'Layout Span', type: 'string', description: 'e.g., md:col-span-2 md:row-span-2' },
  ]
}
`;
