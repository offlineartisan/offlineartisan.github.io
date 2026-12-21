import type {AboutItem} from '~/lib/content/about';

export interface AboutData {
  title: string;
  portrait: {
    src: string | null;
    alt: string;
    width: number;
    height: number;
  };
  legalName: string;
  intro: string[];
  focus: {
    heading: string;
    items: AboutItem[];
  };
  principles: {
    heading: string;
    items: AboutItem[];
  };
  commissions: {
    heading: string;
    lead: string;
    linkLabel: string;
    trail: string;
  };
  instagramLabel: string;
}
