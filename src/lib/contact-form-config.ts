export const ZOHO_FORM_ACTION = 'https://crm.zoho.eu/crm/WebToLeadForm'
export const ZOHO_FORM_NAME = 'WebToLeads644732000017938047'
export const ZOHO_ANALYTICS_SRC =
  'https://crm.zohopublic.eu/crm/WebFormAnalyticsServeServlet?rid=02af036e3531e1ccb642fbd94fcc874229e31472c357aa7b1feaa9657b35d717f8da69142c8815621e80daef3f25c57egid328309f3c43dac220e3f67630004e0f8f795e5c01012af08dc347df06a1277d3gide91f85ca347ccfa60d2e0ff90f1a122a82d1651cd104d3e385f9161fe9c85afdgid4e70a4a18e484b3fb21ba09c24c474f7f1c32911b9356fdce51d47c145aa2f06&tw=af1ab61886fdf3722ebf3004dce1c160709f37c6dcdfe6a3cc7281873b14172b&version=v2'

export const ZOHO_HIDDEN_FIELDS = {
  xnQsjsdp: 'cbbd6287b68a5a467f49c8dfdac4243190f2604b0cd61d7a17e3c4d34c8d566e',
  xmIwtLD:
    'aa116b1e863b0cdc5943fa47cc2cd9b29019b05189af72be3586283d1b2096599994d19b355c563082cd1279def92f53',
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
export const DEFAULT_CONTACT_INTENT = 'terminusdb-contact-us-form'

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

export const PRIVACY_URL = 'https://gettier.ai/privacy'
export const TERMS_URL = 'https://gettier.ai/terms'
