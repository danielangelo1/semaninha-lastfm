import { DEFAULT_LANGUAGE, LANGUAGES, Language, localizePath } from '../i18n/languages';
import { WRAPPED_YEAR } from './wrapped';

// The apex domain redirects here, so canonical URLs must use www
export const SITE_URL = 'https://www.semaninha.net';

interface PageText {
  title: string;
  description: string;
}

export type PageMeta = { path: string } & Record<Language, PageText>;

// Every page listed here is prerendered in each language at build time and goes
// into the sitemap.
// When the seasonal Wrapped route is turned off, remove its entry too.
export const PAGE_META: PageMeta[] = [
  {
    path: '/',
    pt: {
      title: 'Gerador de Semaninha - Colagem Last.fm',
      description:
        'Crie colagens personalizadas dos seus álbuns e artistas mais escutados no Last.fm. Gerador gratuito de semaninha com diferentes períodos e tamanhos.',
    },
    en: {
      title: 'Last.fm Collage Generator - Semaninha',
      description:
        'Create custom collages of your most played Last.fm albums and artists. Free collage generator with different time periods and grid sizes.',
    },
    es: {
      title: 'Generador de collage de Last.fm - Semaninha',
      description:
        'Crea collages personalizados con tus álbumes y artistas más escuchados en Last.fm. Generador gratuito con diferentes períodos y tamaños.',
    },
  },
  {
    path: '/how-to-use',
    pt: {
      title: 'Como usar o semaninha - Colagens do Last.fm',
      description:
        'Passo a passo para criar sua conta no Last.fm, conectar o Spotify e gerar colagens com seus álbuns e artistas mais ouvidos.',
    },
    en: {
      title: 'How to use Semaninha - Last.fm collages',
      description:
        'Step by step: create your Last.fm account, connect Spotify and generate collages of your most played albums and artists.',
    },
    es: {
      title: 'Cómo usar Semaninha - Collages de Last.fm',
      description:
        'Paso a paso para crear tu cuenta en Last.fm, conectar Spotify y generar collages con tus álbumes y artistas más escuchados.',
    },
  },
  {
    path: '/wrapped',
    pt: {
      title: `Wrapped ${WRAPPED_YEAR} do Last.fm - Semaninha`,
      description:
        `Sua retrospectiva musical de ${WRAPPED_YEAR} com os dados do Last.fm: scrobbles, artista do ano, músicas e álbuns mais ouvidos numa imagem para o story.`,
    },
    en: {
      title: `Last.fm Wrapped ${WRAPPED_YEAR} - Semaninha`,
      description:
        `Your ${WRAPPED_YEAR} in music from your Last.fm data: scrobbles, artist of the year, top tracks and albums in a story-sized image.`,
    },
    es: {
      title: `Wrapped ${WRAPPED_YEAR} de Last.fm - Semaninha`,
      description:
        `Tu resumen musical de ${WRAPPED_YEAR} con los datos de Last.fm: scrobbles, artista del año, canciones y álbumes más escuchados en una imagen para tu story.`,
    },
  },
  {
    path: '/lab',
    pt: {
      title: 'Semaninha Lab - Ferramentas experimentais para o Last.fm',
      description:
        'Novas ferramentas para o seu Last.fm que ainda estão em teste, como a compatibilidade musical entre dois usuários.',
    },
    en: {
      title: 'Semaninha Lab - Experimental Last.fm tools',
      description:
        'New tools for your Last.fm that are still being tested, like the music compatibility between two users.',
    },
    es: {
      title: 'Semaninha Lab - Herramientas experimentales para Last.fm',
      description:
        'Nuevas herramientas para tu Last.fm que todavía están en prueba, como la compatibilidad musical entre dos usuarios.',
    },
  },
  {
    path: '/lab/compatibility',
    pt: {
      title: 'Compatibilidade musical no Last.fm - Semaninha',
      description:
        'Compare seu Last.fm com o de um amigo: porcentagem de compatibilidade e os artistas que vocês dois mais ouvem, numa imagem pronta para compartilhar.',
    },
    en: {
      title: 'Last.fm music compatibility - Semaninha',
      description:
        "Compare your Last.fm with a friend's: your compatibility percentage and the artists you both play the most, in an image ready to share.",
    },
    es: {
      title: 'Compatibilidad musical en Last.fm - Semaninha',
      description:
        'Compara tu Last.fm con el de un amigo: porcentaje de compatibilidad y los artistas que ambos escuchan más, en una imagen lista para compartir.',
    },
  },
  {
    path: '/lab/monthly',
    pt: {
      title: 'Seu artista de cada mês no Last.fm - Semaninha',
      description:
        'Veja qual artista você mais ouviu em cada um dos últimos 12 meses, numa imagem pronta para compartilhar.',
    },
    en: {
      title: 'Your top Last.fm artist of each month - Semaninha',
      description:
        'See which artist you played the most in each of the last 12 months, in an image ready to share.',
    },
    es: {
      title: 'Tu artista de cada mes en Last.fm - Semaninha',
      description:
        'Descubre qué artista escuchaste más en cada uno de los últimos 12 meses, en una imagen lista para compartir.',
    },
  },
  {
    path: '/lab/forgotten',
    pt: {
      title: 'Artistas que você abandonou no Last.fm - Semaninha',
      description:
        'Descubra quais dos seus artistas mais ouvidos de todos os tempos você parou de escutar nos últimos meses.',
    },
    en: {
      title: 'Your forgotten Last.fm artists - Semaninha',
      description:
        'Find out which of your all-time most played artists you stopped listening to in recent months.',
    },
    es: {
      title: 'Tus artistas olvidados en Last.fm - Semaninha',
      description:
        'Descubre cuáles de tus artistas más escuchados de todos los tiempos dejaste de escuchar en los últimos meses.',
    },
  },
  {
    path: '/lab/group',
    pt: {
      title: 'Compatibilidade musical em grupo no Last.fm - Semaninha',
      description:
        'Compare o Last.fm de 3 a 5 amigos e descubra quem combina com quem e qual é a dupla mais compatível.',
    },
    en: {
      title: 'Last.fm group compatibility - Semaninha',
      description:
        'Compare the Last.fm of 3 to 5 friends and find out who matches whom and which pair is the most compatible.',
    },
    es: {
      title: 'Compatibilidad musical en grupo en Last.fm - Semaninha',
      description:
        'Compara el Last.fm de 3 a 5 amigos y descubre quién combina con quién y cuál es el dúo más compatible.',
    },
  },
  {
    path: '/lab/roast',
    pt: {
      title: 'Roast do seu gosto musical no Last.fm - Semaninha',
      description:
        'Receba uma nota, um veredito e piadas sem dó sobre o que você anda ouvindo no Last.fm, numa imagem pronta para compartilhar.',
    },
    en: {
      title: 'Last.fm music taste roast - Semaninha',
      description:
        "Get a grade, a verdict and merciless jokes about what you've been playing on Last.fm, in an image ready to share.",
    },
    es: {
      title: 'Roast de tu gusto musical en Last.fm - Semaninha',
      description:
        'Recibe una nota, un veredicto y chistes sin piedad sobre lo que andas escuchando en Last.fm, en una imagen lista para compartir.',
    },
  },
  {
    path: '/lab/rainbow',
    pt: {
      title: 'Colagem arco-íris dos seus álbuns no Last.fm - Semaninha',
      description:
        'Gere uma colagem com as capas dos álbuns que você mais ouve no Last.fm organizadas por cor, de até 20x20, pronta para baixar.',
    },
    en: {
      title: 'Last.fm rainbow collage, sorted by color - Semaninha',
      description:
        'Create a collage of your most played Last.fm albums with the covers sorted by color, up to 20x20, ready to download.',
    },
    es: {
      title: 'Collage arcoíris de tus álbumes en Last.fm - Semaninha',
      description:
        'Crea un collage con las portadas de los álbumes que más escuchas en Last.fm ordenadas por color, de hasta 20x20, listo para descargar.',
    },
  },
  {
    path: '/what-is-a-scrobble',
    pt: {
      title: 'O que é um scrobble no Last.fm? - Semaninha',
      description:
        'Entenda o que é um scrobble, como o Last.fm registra o que você ouve, quando uma música conta e como seu histórico vira estatísticas e colagens.',
    },
    en: {
      title: 'What is a scrobble on Last.fm? - Semaninha',
      description:
        'What a scrobble is, how Last.fm records what you listen to, when a track counts and how your history becomes stats and collages.',
    },
    es: {
      title: '¿Qué es un scrobble en Last.fm? - Semaninha',
      description:
        'Qué es un scrobble, cómo registra Last.fm lo que escuchas, cuándo cuenta una canción y cómo tu historial se convierte en estadísticas y collages.',
    },
  },
  {
    path: '/connect-your-player',
    pt: {
      title: 'Como conectar o Spotify ao Last.fm - Semaninha',
      description:
        'Passo a passo para conectar o Spotify e outros players ao Last.fm e começar a registrar o que você ouve, com dicas para quando as músicas não aparecem.',
    },
    en: {
      title: 'How to connect Spotify to Last.fm - Semaninha',
      description:
        "Step by step to connect Spotify and other players to Last.fm and start recording what you listen to, with tips for when tracks don't show up.",
    },
    es: {
      title: 'Cómo conectar Spotify a Last.fm - Semaninha',
      description:
        'Paso a paso para conectar Spotify y otros reproductores a Last.fm y empezar a registrar lo que escuchas, con consejos para cuando las canciones no aparecen.',
    },
  },
  {
    path: '/about',
    pt: {
      title: 'Sobre o semaninha',
      description:
        'O que é o semaninha, como ele gera colagens a partir do seu histórico do Last.fm, quem faz o site e como ele se mantém.',
    },
    en: {
      title: 'About Semaninha',
      description:
        'What Semaninha is, how it makes collages from your Last.fm history, who builds the site and how it keeps running.',
    },
    es: {
      title: 'Acerca de Semaninha',
      description:
        'Qué es Semaninha, cómo genera collages a partir de tu historial de Last.fm, quién hace el sitio y cómo se mantiene.',
    },
  },
  {
    path: '/support',
    pt: {
      title: 'Apoie o semaninha',
      description:
        'Ajude a manter o semaninha no ar com uma contribuição via Pix e veja outras formas de apoiar o projeto.',
    },
    en: {
      title: 'Support Semaninha',
      description:
        'Help keep Semaninha online with a contribution via Pix, and see other ways to support the project.',
    },
    es: {
      title: 'Apoya a Semaninha',
      description:
        'Ayuda a mantener Semaninha en línea con una contribución por Pix y descubre otras formas de apoyar el proyecto.',
    },
  },
  {
    path: '/privacy',
    pt: {
      title: 'Política de Privacidade - Semaninha',
      description:
        'Como o semaninha usa os dados do Last.fm, além dos cookies do Google Analytics e do Google AdSense.',
    },
    en: {
      title: 'Privacy Policy - Semaninha',
      description:
        'How Semaninha uses Last.fm data, plus the cookies from Google Analytics and Google AdSense.',
    },
    es: {
      title: 'Política de Privacidad - Semaninha',
      description:
        'Cómo usa Semaninha los datos de Last.fm, además de las cookies de Google Analytics y Google AdSense.',
    },
  },
];

/** Title and description of a page, given its path without the language prefix */
export const getPageMeta = (path: string, language: Language): PageText & { path: string } => {
  const page = PAGE_META.find((entry) => entry.path === path) ?? PAGE_META[0];
  return { path: page.path, ...page[language] };
};

export const getCanonicalUrl = (path: string, language: Language): string =>
  `${SITE_URL}${localizePath(path, language)}`;

/** hreflang links: every version of the page, itself included, plus the default one */
export const getAlternates = (path: string): Array<{ hreflang: string; href: string }> => [
  ...LANGUAGES.map(({ code }) => ({ hreflang: code as string, href: getCanonicalUrl(path, code) })),
  { hreflang: 'x-default', href: getCanonicalUrl(path, DEFAULT_LANGUAGE) },
];
