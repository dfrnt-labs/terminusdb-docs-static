export const ZOHO_FORM_ACTION = 'https://crm.zoho.eu/crm/WebToLeadForm'
export const ZOHO_FORM_NAME = 'WebToLeads644732000017938047'
export const ZOHO_FORM_ID = 'webform644732000017938047'
export const ZOHO_WEBFORM_NUMBER = '644732000017938047'
export const ZOHO_ANALYTICS_SRC =
  'https://crm.zohopublic.eu/crm/WebFormAnalyticsServeServlet?rid=b8cc4f1a0d6928621e02fa78fc411715482f3878052e94ea99ad03a49bb7321c89b37ebc0d23de73d26cff854ae6c9f3gid24ede7a32064f5e3bf025dd2bf9006de2911c95b54d177d361713637b2fda118gid898a6a8a3af103023e71a91eebc8dd96d48a9df0166147978f54c24a107615f5gidbb242017db542fe4232b62337b9d52c4e9de83a5eb1afff218db051b96690e3e&tw=285b6bcc3ba4342f2e1d054ca6415acfa395a367284f5e2bc797f9ad18dbf821&version=v2'

export const ZOHO_HIDDEN_FIELDS = {
  xnQsjsdp: 'aae26cc989b3b8a573442ff0b6c8bca9b25356a82a0171a9220097c194938580',
  xmIwtLD:
    '467c9a554b3a3edf7533f92d6217d32e86da4664ba40bf105291baca10ef02fc6b83790daa345d55a7c9093b257d9b21',
  actionType: 'TGVhZHM=',
  returnURL: 'https://terminusdb.com/contact/thanks/',
  zc_gad: '',
  ldeskuid: '',
  LDTuvid: '',
} as const

export const ZOHO_HONEYPOT_NAME = 'aG9uZXlwb3Q'

export const LEAD_MAGNET_CATEGORIES = [
  'No Magnet',
  'Twinfox White Paper Request',
  'Newsletter sign-up',
  'Webinar registration',
  'Twinfox Architecture Download',
  'TerminusDB Discord',
  'Twinfox.ai Waiting List',
  'TerminusDB Contact Us Lead',
  'TerminusDB Content Magnet',
  'TerminusDB Newsletter',
] as const

export type LeadMagnetCategory = (typeof LEAD_MAGNET_CATEGORIES)[number]

export const DEFAULT_LEAD_CATEGORY: LeadMagnetCategory =
  'TerminusDB Contact Us Lead'
export { DEFAULT_CONTACT_INTENT } from './contact-source'

export const CURRENT_SYSTEM_OPTIONS = [
  '-None-',
  'TerminusDB',
  'ImmuDB',
  'MongoDB',
  'DoltDB',
  'Neo4j',
  'ArangoDB',
  'Elasticsearch',
  'CosmosDB',
  'OrientDB',
  'Amazon Neptune',
  'Fluree',
  'RelationalAI',
  'PowerBI',
  'Databricks',
  'Microsoft Fabric',
  'Qlikview',
  'Other',
] as const

export const PRIVACY_URL = 'https://gettier.ai/policy'
export const TERMS_URL = 'https://gettier.ai/terms'

export const RECAPTCHA_SITE_KEY = '6LejM0AuAAAAAPt7pEMt_pI948O8bPzOB4lTgBZw'
export const RECAPTCHA_CONTAINER_ID = 'recap644732000017938047'
export const RECAPTCHA_SRC = 'https://www.google.com/recaptcha/api.js'
export const RECAPTCHA_ERROR =
  'Captcha validation failed. If you are not a robot then please try again.'

export const SALESIQ_SRC = 'https://salesiq.zoho.eu/widget'
export const SALESIQ_WIDGET_CODE =
  'siq7ba25c5237edde213903a8c71448d2e489c6fe6c7ef8b70492bb94f262d3f531'
