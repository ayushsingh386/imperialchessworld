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
