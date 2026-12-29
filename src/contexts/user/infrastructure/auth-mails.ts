import type { Mail } from '@/shared/application/mailer';

interface Content {
  readonly subject: string;
  readonly intro: string;
  readonly action: { readonly label: string; readonly url: string };
  readonly outro: string;
}

// The name typed at sign-up is never used: anyone could send their own words to a stranger.
export function confirmationMail(to: string, url: string): Mail {
  return createMail(to, {
    subject: 'Confirmez votre email',
    intro: 'Pour activer votre compte Nocio, confirmez votre adresse email.',
    action: { label: 'Confirmer mon email', url },
    outro:
      "Ce lien est valable une heure. Si vous n'avez pas créé de compte, ignorez ce message : le compte restera inactif.",
  });
}

export function existingAccountMail(to: string, url: string): Mail {
  return createMail(to, {
    subject: 'Vous avez déjà un compte',
    intro:
      "Quelqu'un a voulu créer un compte Nocio avec votre adresse, mais elle en a déjà un. Connectez-vous, ou choisissez un nouveau mot de passe si vous ne connaissez pas celui du compte.",
    action: { label: 'Choisir un mot de passe', url },
    outro: "Si ce n'était pas vous, ignorez ce message : rien n'a changé.",
  });
}

export function passwordResetMail(to: string, url: string): Mail {
  return createMail(to, {
    subject: 'Choisissez un nouveau mot de passe',
    intro: 'Vous avez demandé à changer le mot de passe de votre compte Nocio.',
    action: { label: 'Choisir un mot de passe', url },
    outro:
      "Ce lien est valable une heure. Si vous n'avez rien demandé, ignorez ce message : votre mot de passe ne change pas.",
  });
}

function createMail(to: string, { subject, intro, action, outro }: Content): Mail {
  return {
    to,
    subject,
    text: `Bonjour,\n\n${intro}\n\n${action.label} :\n${action.url}\n\n${outro}\n\nNocio\n`,
    html: `<!doctype html>
<html lang="fr">
  <body style="margin:0;padding:32px 16px;background:#f6f8f3;font-family:Gabarito,'Trebuchet MS',sans-serif;font-size:17px;line-height:24px;color:#17402f">
    <div style="max-width:480px;margin:0 auto;padding:16px 24px;border-radius:28px;background:#ffffff">
      <p>Bonjour,</p>
      <p>${intro}</p>
      <p style="margin:32px 0"><a href="${action.url.replaceAll('&', '&amp;')}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#17402f;color:#ffffff;font-weight:600;text-decoration:none">${action.label}</a></p>
      <p style="font-size:15px;line-height:20px;color:#46604f">${outro}</p>
    </div>
  </body>
</html>
`,
  };
}
