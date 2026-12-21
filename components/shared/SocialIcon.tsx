import React from 'react';
import {
  Dribbble, Facebook, Github, GlobeIcon, Instagram, Linkedin, MessageCircleIcon, Twitter, Youtube, type LucideIcon
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  Facebook,
  LinkedIn: Linkedin,
  Instagram,
  X: Twitter,
  YouTube: Youtube,
  GitHub: Github,
  Dribbble,
  WhatsApp: MessageCircleIcon
};

export function SocialIcon({ platform, className }: { platform: string; className?: string }) {
  const Icon = ICONS[platform] ?? GlobeIcon;
  return <Icon className={className} aria-hidden />;
}
