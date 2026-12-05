import {defineField, defineType} from 'sanity'

/**
 * Operational documents: visit slots and the requests, registrations,
 * contributions and messages created by the website.
 *
 * They use liveEdit: a change is saved immediately, without a draft to publish,
 * so the website and the confirmation emails react straight away and the place
 * counts the website keeps are never overwritten by an old draft.
 */

const STATUS = [
  {title: 'En attente', value: 'pending'},
  {title: 'Confirmée', value: 'confirmed'},
  {title: 'Refusée', value: 'declined'},
  {title: 'Annulée', value: 'cancelled'},
  {title: 'Venue / présente', value: 'attended'},
]

const VISIT_LANGS = [
  {title: 'Français', value: 'fr'},
  {title: 'Wolof', value: 'wo'},
  {title: 'Anglais', value: 'en'},
]

const hidden = (name: string, type = 'string') => defineField({name, type, hidden: true, readOnly: true})

export const visitSlot = defineType({
  name: 'visitSlot',
  title: 'Créneau de visite',
  type: 'document',
  liveEdit: true,
  fields: [
    defineField({name: 'date', title: 'Date', type: 'date', options: {dateFormat: 'YYYY-MM-DD'}, validation: (r) => r.required()}),
    defineField({
      name: 'time',
      title: 'Heure',
      type: 'string',
      description: 'Format 11:30',
      validation: (r) => r.required().regex(/^\d{1,2}:\d{2}$/, {name: 'heure'}),
    }),
    defineField({
      name: 'capacity',
      title: 'Places',
      type: 'number',
      initialValue: 12,
      description: 'Nombre de visiteurs que le guide peut accueillir sur ce créneau (12 au plus par groupe).',
      validation: (r) => r.required().min(1).max(40).integer(),
    }),
    defineField({
      name: 'status',
      title: 'Statut',
      type: 'string',
      initialValue: 'open',
      options: {list: [{title: 'Ouvert aux demandes', value: 'open'}, {title: 'Fermé', value: 'closed'}], layout: 'radio'},
      description: 'Fermez le créneau si le guide n’est plus disponible. Prévenez les visiteurs déjà confirmés.',
      validation: (r) => r.required(),
    }),
    defineField({name: 'guide', title: 'Guide', type: 'string'}),
    defineField({name: 'languages', title: 'Langues du guide', type: 'array', of: [{type: 'string'}], options: {list: VISIT_LANGS}}),
    defineField({
      name: 'reserved',
      title: 'Places demandées',
      type: 'number',
      readOnly: true,
      initialValue: 0,
      description: 'Tenu à jour par le site : demandes en attente et confirmées.',
    }),
    defineField({name: 'note', title: 'Note interne', type: 'text', rows: 2}),
  ],
  orderings: [{title: 'Date', name: 'date', by: [{field: 'date', direction: 'asc'}, {field: 'time', direction: 'asc'}]}],
  preview: {
    select: {date: 'date', time: 'time', capacity: 'capacity', reserved: 'reserved', status: 'status', guide: 'guide'},
    prepare: ({date, time, capacity, reserved = 0, status, guide}) => ({
      title: `${date ?? '?'} · ${time ?? '?'}`,
      subtitle: `${status === 'closed' ? 'FERMÉ · ' : ''}${reserved}/${capacity ?? '?'} places${guide ? ` · ${guide}` : ''}`,
    }),
  },
})

export const visitRequest = defineType({
  name: 'visitRequest',
  title: 'Demande de visite',
  type: 'document',
  liveEdit: true,
  fields: [
    defineField({
      name: 'status',
      title: 'Statut',
      type: 'string',
      options: {list: STATUS, layout: 'radio'},
      description:
        'Confirmer ou refuser envoie un e-mail au visiteur. Refuser ou annuler libère les places du créneau.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'staffNote',
      title: 'Message au visiteur (facultatif)',
      type: 'text',
      rows: 3,
      description: 'Ajouté à l’e-mail de confirmation ou de refus. Écrivez-le avant de changer le statut.',
    }),
    defineField({name: 'reference', title: 'Référence', type: 'string', readOnly: true}),
    defineField({name: 'slot', title: 'Créneau', type: 'reference', to: [{type: 'visitSlot'}], readOnly: true}),
    defineField({name: 'date', title: 'Date', type: 'date', readOnly: true}),
    defineField({name: 'time', title: 'Heure', type: 'string', readOnly: true}),
    defineField({name: 'people', title: 'Personnes', type: 'number', readOnly: true}),
    defineField({name: 'visitLanguage', title: 'Langue de visite', type: 'string', options: {list: VISIT_LANGS}, readOnly: true}),
    defineField({name: 'name', title: 'Nom', type: 'string', readOnly: true}),
    defineField({name: 'email', title: 'E-mail', type: 'string', readOnly: true}),
    defineField({name: 'phone', title: 'Téléphone', type: 'string', readOnly: true}),
    defineField({name: 'submittedAt', title: 'Reçue le', type: 'datetime', readOnly: true}),
    hidden('siteLanguage'),
    hidden('notifiedStatus'),
    hidden('notifiedAt', 'datetime'),
    hidden('placesReleased', 'boolean'),
  ],
  orderings: [{title: 'Date de visite', name: 'date', by: [{field: 'date', direction: 'asc'}, {field: 'time', direction: 'asc'}]}],
  preview: {
    select: {name: 'name', date: 'date', time: 'time', people: 'people', status: 'status', ref: 'reference'},
    prepare: ({name, date, time, people, status, ref}) => ({
      title: `${name} · ${people} pers.`,
      subtitle: `${STATUS.find((s) => s.value === status)?.title ?? status} · ${date} ${time} · ${ref}`,
    }),
  },
})

export const eventRegistration = defineType({
  name: 'eventRegistration',
  title: 'Inscription à un événement',
  type: 'document',
  liveEdit: true,
  fields: [
    defineField({
      name: 'status',
      title: 'Statut',
      type: 'string',
      options: {list: STATUS, layout: 'radio'},
      description: 'Confirmer ou refuser envoie un e-mail. Pour un événement payant, indiquez le tarif et le paiement dans le message.',
      validation: (r) => r.required(),
    }),
    defineField({name: 'staffNote', title: 'Message à la personne (facultatif)', type: 'text', rows: 3}),
    defineField({name: 'reference', title: 'Référence', type: 'string', readOnly: true}),
    defineField({name: 'event', title: 'Événement', type: 'reference', to: [{type: 'event'}], weak: true, readOnly: true}),
    defineField({name: 'eventTitle', title: 'Titre', type: 'string', readOnly: true}),
    defineField({name: 'date', title: 'Date', type: 'date', readOnly: true}),
    defineField({name: 'access', title: 'Accès', type: 'string', readOnly: true}),
    defineField({name: 'people', title: 'Personnes', type: 'number', readOnly: true}),
    defineField({name: 'name', title: 'Nom', type: 'string', readOnly: true}),
    defineField({name: 'email', title: 'E-mail', type: 'string', readOnly: true}),
    defineField({name: 'phone', title: 'Téléphone', type: 'string', readOnly: true}),
    defineField({name: 'message', title: 'Message', type: 'text', readOnly: true}),
    defineField({name: 'submittedAt', title: 'Reçue le', type: 'datetime', readOnly: true}),
    hidden('siteLanguage'),
    hidden('notifiedStatus'),
    hidden('notifiedAt', 'datetime'),
    hidden('placesReleased', 'boolean'),
  ],
  preview: {
    select: {name: 'name', title: 'eventTitle', people: 'people', status: 'status', date: 'date'},
    prepare: ({name, title, people, status, date}) => ({
      title: `${name} · ${people} pers.`,
      subtitle: `${STATUS.find((s) => s.value === status)?.title ?? status} · ${title} · ${date}`,
    }),
  },
})

export const capacityCounter = defineType({
  name: 'capacityCounter',
  title: 'Compteur de places',
  type: 'document',
  liveEdit: true,
  readOnly: true,
  fields: [
    defineField({name: 'target', title: 'Événement', type: 'reference', to: [{type: 'event'}], weak: true}),
    defineField({name: 'reserved', title: 'Places demandées', type: 'number'}),
  ],
})

export const donation = defineType({
  name: 'donation',
  title: 'Contribution',
  type: 'document',
  liveEdit: true,
  readOnly: true,
  fields: [
    defineField({
      name: 'status',
      title: 'Statut',
      type: 'string',
      options: {list: [{title: 'En attente', value: 'pending'}, {title: 'Payée', value: 'completed'}, {title: 'Échouée', value: 'failed'}]},
    }),
    defineField({name: 'amount', title: 'Montant (FCFA)', type: 'number'}),
    defineField({name: 'eur', title: 'Montant débité (EUR, PayPal)', type: 'string'}),
    defineField({name: 'method', title: 'Moyen', type: 'string'}),
    defineField({name: 'provider', title: 'Service de paiement', type: 'string'}),
    defineField({name: 'providerToken', title: 'Référence du paiement', type: 'string'}),
    defineField({name: 'payerEmail', title: 'E-mail du payeur', type: 'string'}),
    defineField({name: 'startedAt', title: 'Commencée le', type: 'datetime'}),
    defineField({name: 'completedAt', title: 'Payée le', type: 'datetime'}),
    hidden('currency'),
    hidden('siteLanguage'),
    hidden('acknowledged', 'boolean'),
  ],
  preview: {
    select: {amount: 'amount', method: 'method', status: 'status', at: 'startedAt'},
    prepare: ({amount, method, status, at}) => ({
      title: `${new Intl.NumberFormat('fr-FR').format(amount ?? 0)} FCFA · ${method}`,
      subtitle: `${status === 'completed' ? 'Payée' : status === 'failed' ? 'Échouée' : 'En attente'} · ${at?.slice(0, 10) ?? ''}`,
    }),
  },
})

export const inquiry = defineType({
  name: 'inquiry',
  title: 'Message',
  type: 'document',
  liveEdit: true,
  fields: [
    defineField({
      name: 'status',
      title: 'Suivi',
      type: 'string',
      options: {
        list: [
          {title: 'Reçu', value: 'received'},
          {title: 'Répondu', value: 'replied'},
          {title: 'Accord / confirmé', value: 'confirmed'},
          {title: 'Terminé', value: 'completed'},
          {title: 'Décliné', value: 'declined'},
          {title: 'Sans réponse', value: 'no_response'},
        ],
        layout: 'radio',
      },
    }),
    defineField({name: 'staffNote', title: 'Notes internes', type: 'text', rows: 3}),
    defineField({
      name: 'kind',
      title: 'Type',
      type: 'string',
      readOnly: true,
      options: {list: [{title: 'Contact', value: 'contact'}, {title: 'Collaboration', value: 'collaboration'}]},
    }),
    defineField({name: 'name', title: 'Nom', type: 'string', readOnly: true}),
    defineField({name: 'email', title: 'E-mail', type: 'string', readOnly: true}),
    defineField({name: 'phone', title: 'Téléphone', type: 'string', readOnly: true}),
    defineField({name: 'organisation', title: 'Organisation', type: 'string', readOnly: true}),
    defineField({name: 'format', title: 'Collaboration', type: 'string', readOnly: true}),
    defineField({name: 'proposedDate', title: 'Date envisagée', type: 'string', readOnly: true}),
    defineField({name: 'audience', title: 'Public', type: 'string', readOnly: true}),
    defineField({name: 'budget', title: 'Budget', type: 'string', readOnly: true}),
    defineField({name: 'message', title: 'Message', type: 'text', readOnly: true}),
    defineField({name: 'submittedAt', title: 'Reçu le', type: 'datetime', readOnly: true}),
    hidden('siteLanguage'),
  ],
  preview: {
    select: {name: 'name', org: 'organisation', kind: 'kind', status: 'status', at: 'submittedAt'},
    prepare: ({name, org, kind, status, at}) => ({
      title: org ? `${org} · ${name}` : name,
      subtitle: `${kind === 'collaboration' ? 'Collaboration' : 'Contact'} · ${status ?? 'received'} · ${at?.slice(0, 10) ?? ''}`,
    }),
  },
})

export const newsletterSubscriber = defineType({
  name: 'newsletterSubscriber',
  title: 'Inscrit à la newsletter',
  type: 'document',
  liveEdit: true,
  fields: [
    defineField({name: 'email', title: 'E-mail', type: 'string', readOnly: true}),
    defineField({
      name: 'status',
      title: 'Statut',
      type: 'string',
      options: {list: [{title: 'Inscrit', value: 'subscribed'}, {title: 'Désinscrit', value: 'unsubscribed'}]},
    }),
    defineField({name: 'subscribedAt', title: 'Inscrit le', type: 'datetime', readOnly: true}),
    hidden('siteLanguage'),
  ],
  preview: {select: {title: 'email', subtitle: 'status'}},
})
