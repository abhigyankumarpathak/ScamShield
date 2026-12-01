import { Linking, Platform } from 'react-native';

// Keep digits and a leading + so tel:/sms: links work everywhere.
export function cleanPhone(phone: string): string {
  const trimmed = phone.trim();
  const plus = trimmed.startsWith('+') ? '+' : '';
  return plus + trimmed.replace(/\D/g, '');
}

export function isValidPhone(phone: string): boolean {
  const digits = cleanPhone(phone).replace('+', '');
  return digits.length >= 7 && digits.length <= 15;
}

export function callUrl(phone: string): string {
  return `tel:${cleanPhone(phone)}`;
}

// iOS uses "&body=", Android and web use "?body=".
export function smsUrl(phone: string, body?: string): string {
  const base = `sms:${cleanPhone(phone)}`;
  if (!body) return base;
  const sep = Platform.OS === 'ios' ? '&' : '?';
  return `${base}${sep}body=${encodeURIComponent(body)}`;
}

export async function openUrl(url: string): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

export function askTrustedPersonText(name: string, message?: string): string {
  const intro = `Hi ${name}, I got this message. Is it real? Can you help me check?`;
  if (!message) return intro;
  const short = message.length > 600 ? `${message.slice(0, 600)}…` : message;
  return `${intro}\n\n"${short}"`;
}
