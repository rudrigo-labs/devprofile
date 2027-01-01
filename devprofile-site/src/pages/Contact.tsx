import {
  AlertCircle,
  Dribbble,
  Facebook,
  Github,
  Gitlab,
  Globe,
  Instagram,
  Linkedin,
  Loader2,
  LucideIcon,
  Mail,
  MessageCircle,
  Smartphone,
  Twitch,
  Twitter,
  Youtube,
} from 'lucide-react';
import { useContact } from '../hooks/useContact';
import { ContactItem } from '../types/portfolio';

const WhatsAppIcon = ({ className }: { className?: string }) => (
    <svg role="img" aria-label="WhatsApp" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
);

const buildWhatsAppUrl = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  const number = digits.startsWith('55') ? digits : `55${digits}`;
  return `https://wa.me/${number}`;
};

interface ContactView {
  icon: LucideIcon;
  label?: string;
  text: string;
  href?: string;
  withWhatsApp?: boolean;
}

const socialLinks: Record<string, { icon: LucideIcon; text: string }> = {
  linkedin: { icon: Linkedin, text: 'LinkedIn' },
  github: { icon: Github, text: 'GitHub' },
  gitlab: { icon: Gitlab, text: 'GitLab' },
  facebook: { icon: Facebook, text: 'Facebook' },
  instagram: { icon: Instagram, text: 'Instagram' },
  twitter: { icon: Twitter, text: 'Twitter' },
  x: { icon: Twitter, text: 'X' },
  youtube: { icon: Youtube, text: 'YouTube' },
  twitch: { icon: Twitch, text: 'Twitch' },
  dribbble: { icon: Dribbble, text: 'Dribbble' },
};

const buildContactView = (item: ContactItem): ContactView => {
  if (item.type === 'email') {
    return { icon: Mail, label: 'E-mail', text: item.value };
  }

  if (item.type === 'whatsapp') {
    return {
      icon: MessageCircle,
      label: 'WhatsApp',
      text: item.value,
      href: buildWhatsAppUrl(item.value),
      withWhatsApp: true,
    };
  }

  if (item.type === 'phone') {
    return { icon: Smartphone, label: 'Celular', text: item.value };
  }

  const social = socialLinks[item.type];
  if (social) {
    return { icon: social.icon, text: social.text, href: item.value };
  }

  return {
    icon: Globe,
    text: item.value,
    href: /^https?:\/\//.test(item.value) ? item.value : undefined,
  };
};

const Contact = () => {
  const { data, loading, error } = useContact();

  if (loading) {
    return (
        <div className="flex items-center gap-2 text-gray-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Carregando...</span>
        </div>
    );
  }

  if (error || !data) {
    return (
        <div className="flex items-center gap-2 text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span>Erro: {error}</span>
        </div>
    );
  }

  return (
      <div className="animate-in fade-in duration-500 max-w-4xl">
        <div className="text-gray-500 mb-6">{'// Contato'}</div>

        <div className="flex flex-col gap-3">
          {data
              .filter((item) => item.value)
              .map((item) => {
                const view = buildContactView(item);
                const Icon = view.icon;

                const content = (
                    <>
                      <Icon className="w-5 h-5 text-vscode-keyword shrink-0" />
                      <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 min-w-0 flex-1">
                        {view.label && (
                            <span className="text-gray-500 text-xs sm:text-sm shrink-0">
                      {view.label}
                    </span>
                        )}
                        <span className="break-all sm:break-normal">{view.text}</span>
                      </div>
                      {view.withWhatsApp && (
                          <WhatsAppIcon className="w-5 h-5 ml-auto text-[#25D366] shrink-0" />
                      )}
                    </>
                );

                return view.href ? (
                    <a
                        key={`${item.type}-${item.value}`}
                        href={view.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 bg-vscode-sidebar border border-gray-800 rounded-lg px-4 sm:px-5 py-3.5 sm:py-4 hover:border-vscode-keyword transition-all no-underline text-gray-200 min-w-0"
                    >
                      {content}
                    </a>
                ) : (
                    <div
                        key={`${item.type}-${item.value}`}
                        className="flex items-center gap-3 bg-vscode-sidebar border border-gray-800 rounded-lg px-4 sm:px-5 py-3.5 sm:py-4 text-gray-200 min-w-0"
                    >
                      {content}
                    </div>
                );
              })}
        </div>
      </div>
  );
};

export default Contact;