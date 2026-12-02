/**
 * Decorates the block with a simple "Hello" message.
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  // Create a new paragraph element
  const message = document.createElement('p');
  message.textContent = 'Hello';

  // Clear any existing placeholder content from the document and append the new element
  block.textContent = '';
  block.append(message);
}
