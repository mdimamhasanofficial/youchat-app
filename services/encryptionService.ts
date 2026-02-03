
/**
 * Simple End-to-End Encryption Service simulation using Web Crypto API.
 * In a real production app, this would involve complex key exchange (like Signal Protocol).
 * For this demo, we derive a stable key based on the Chat ID to ensure 
 * messages persist correctly across the session.
 */

export class EncryptionService {
  private static ALGORITHM = 'AES-GCM';

  // In a real app, keys would be exchanged and stored securely in IndexedDB
  private async getChatKey(chatId: string): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(`secret-salt-${chatId}`),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: encoder.encode('imo-static-salt'),
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: EncryptionService.ALGORITHM, length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async encrypt(text: string, chatId: string): Promise<string> {
    try {
      const key = await this.getChatKey(chatId);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encoder = new TextEncoder();
      const encodedText = encoder.encode(text);

      const ciphertext = await crypto.subtle.encrypt(
        { name: EncryptionService.ALGORITHM, iv },
        key,
        encodedText
      );

      // Combine IV and Ciphertext for storage
      const combined = new Uint8Array(iv.length + ciphertext.byteLength);
      combined.set(iv);
      combined.set(new Uint8Array(ciphertext), iv.length);

      return btoa(String.fromCharCode(...combined));
    } catch (e) {
      console.error('Encryption failed', e);
      return text; // Fallback
    }
  }

  async decrypt(encryptedBase64: string, chatId: string): Promise<string> {
    try {
      const key = await this.getChatKey(chatId);
      const combined = new Uint8Array(
        atob(encryptedBase64)
          .split('')
          .map((c) => c.charCodeAt(0))
      );

      const iv = combined.slice(0, 12);
      const ciphertext = combined.slice(12);

      const decrypted = await crypto.subtle.decrypt(
        { name: EncryptionService.ALGORITHM, iv },
        key,
        ciphertext
      );

      return new TextDecoder().decode(decrypted);
    } catch (e) {
      // If decryption fails, it might be unencrypted legacy text
      return encryptedBase64;
    }
  }
}

export const encryptionService = new EncryptionService();
