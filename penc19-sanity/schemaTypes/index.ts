import menuItemType from './menuItemType'
import menuType from './menuType'
import eventType from './eventType'
import textWithLinksBlock from './textWithLinksBlock'
import siteSettingsType from './siteSettings'
import galleryType from './galleryType'
import pageType from './pageType'
import mediaItem from './mediaItem'
import {
  visitSlot,
  visitRequest,
  eventRegistration,
  capacityCounter,
  donation,
  inquiry,
  newsletterSubscriber,
} from './operations'

// Sections
import richTextSection from './richTextSection'
import sliderSection from './sliderSection'
import logoListSection from './logoListSection'
import callToActionSection from './callToActionSection'
import faqSection from './faqSection'
import mediaTextSection from './mediaTextSection'
import temoignagesSection from './temoignagesSection'
import videoType from './videoType'

export const schemaTypes = [
  menuType,
  pageType,
  menuItemType,
  galleryType,
  eventType,
  videoType,
  textWithLinksBlock,
  siteSettingsType,
  mediaItem,

  // Website operations
  visitSlot,
  visitRequest,
  eventRegistration,
  capacityCounter,
  donation,
  inquiry,
  newsletterSubscriber,

  // Sections
  richTextSection,
  sliderSection,
  faqSection,
  logoListSection,
  callToActionSection,
  mediaTextSection,
  temoignagesSection,
]
