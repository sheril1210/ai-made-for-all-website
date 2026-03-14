jest.mock('bad-words', () => {
    return {
        Filter: jest.fn().mockImplementation(() => {
            return {
                isProfane: jest.fn().mockImplementation((text) => text.includes('damn')),
                clean: jest.fn().mockImplementation((text) => text.replace('damn', 'd***'))
            };
        })
    };
});

import { sanitizeHTML, stripHTML, securifyLinks, sanitizeQAContent } from '../sanitization';

describe('Sanitization Utilities', () => {
    describe('sanitizeHTML', () => {
        it('should strip unsafe tags like script and iframe', () => {
            const dirty = '<p>Hello</p><script>alert("hack")</script><iframe></iframe>';
            const clean = sanitizeHTML(dirty);
            expect(clean).toBe('<p>Hello</p>');
        });

        it('should preserve allowed tags', () => {
            const input = '<p><strong>Bold</strong> <em>Emphasis</em> <a href="https://google.com">Link</a></p><ul><li>Item</li></ul>';
            const clean = sanitizeHTML(input);
            expect(clean).toContain('<strong>Bold</strong>');
            expect(clean).toContain('<em>Emphasis</em>');
            expect(clean).toContain('<a href="https://google.com">Link</a>');
            expect(clean).toContain('<ul><li>Item</li></ul>');
        });

        it('should strip unsafe attributes', () => {
            const input = '<p onmouseover="alert(1)">Text</p>';
            const clean = sanitizeHTML(input);
            expect(clean).toBe('<p>Text</p>');
        });
    });

    describe('stripHTML', () => {
        it('should remove all HTML tags and return plain text', () => {
            const input = '<p>I have a doubt about this lesson</p><script>alert("hack")</script><a href="https://google.com">Google</a>';
            const output = stripHTML(input);
            // stripHTML replaces tags with spaces and trims, so we should get words separated by spaces
            expect(output).toBe('I have a doubt about this lesson alert("hack") Google');
        });
    });

    describe('securifyLinks', () => {
        it('should add rel="nofollow noopener" to links', () => {
            const input = '<a href="https://google.com">Google</a>';
            const output = securifyLinks(input);
            expect(output).toBe('<a href="https://google.com" rel="nofollow noopener">Google</a>');
        });

        it('should not double up rel attributes', () => {
            const input = '<a href="https://google.com" rel="some-rel">Google</a>';
            const output = securifyLinks(input);
            expect(output).toBe(input);
        });
    });

    describe('sanitizeQAContent', () => {
        it('should block profanity for users under 14', () => {
            const input = 'This is a damn test';
            const result = sanitizeQAContent(input, 12);
            expect(result.isValid).toBe(false);
            expect(result.errors[0]).toBe('Your content contains inappropriate language. Please revise.');
        });

        it('should mask profanity for users 14 and older', () => {
            const input = 'This is a damn test';
            const result = sanitizeQAContent(input, 15);
            expect(result.isValid).toBe(true);
            expect(result.sanitized).toContain('d***');
        });
    });
});
