import type {StructureResolver} from 'sanity/structure'

/** Studio menu: day-to-day tasks first, website content after. */
export const structure: StructureResolver = (S) => {
  const filtered = (title: string, type: string, filter: string, order: {field: string; direction: 'asc' | 'desc'}[]) =>
    S.listItem()
      .title(title)
      .child(S.documentList().title(title).schemaType(type).filter(filter).defaultOrdering(order))

  const today = new Date().toISOString().slice(0, 10)

  return S.list()
    .title('Pénc 1.9')
    .items([
      S.listItem()
        .title('Visites')
        .child(
          S.list()
            .title('Visites')
            .items([
              filtered('Demandes en attente', 'visitRequest', '_type == "visitRequest" && status == "pending"', [
                {field: 'date', direction: 'asc'},
              ]),
              filtered('Visites confirmées à venir', 'visitRequest', `_type == "visitRequest" && status == "confirmed" && date >= "${today}"`, [
                {field: 'date', direction: 'asc'},
              ]),
              filtered('Toutes les demandes', 'visitRequest', '_type == "visitRequest"', [{field: 'date', direction: 'desc'}]),
              S.divider(),
              filtered('Créneaux à venir', 'visitSlot', `_type == "visitSlot" && date >= "${today}"`, [
                {field: 'date', direction: 'asc'},
                {field: 'time', direction: 'asc'},
              ]),
              S.documentTypeListItem('visitSlot').title('Tous les créneaux'),
            ]),
        ),
      S.listItem()
        .title('Inscriptions aux événements')
        .child(
          S.list()
            .title('Inscriptions')
            .items([
              filtered('En attente', 'eventRegistration', '_type == "eventRegistration" && status == "pending"', [
                {field: 'date', direction: 'asc'},
              ]),
              filtered('Toutes', 'eventRegistration', '_type == "eventRegistration"', [{field: 'date', direction: 'desc'}]),
            ]),
        ),
      S.listItem()
        .title('Messages et collaborations')
        .child(
          S.list()
            .title('Messages')
            .items([
              filtered('À traiter', 'inquiry', '_type == "inquiry" && (!defined(status) || status == "received")', [
                {field: 'submittedAt', direction: 'desc'},
              ]),
              filtered('Tous', 'inquiry', '_type == "inquiry"', [{field: 'submittedAt', direction: 'desc'}]),
            ]),
        ),
      S.listItem()
        .title('Contributions')
        .child(
          S.list()
            .title('Contributions')
            .items([
              filtered('Payées', 'donation', '_type == "donation" && status == "completed"', [{field: 'completedAt', direction: 'desc'}]),
              filtered('Toutes', 'donation', '_type == "donation"', [{field: 'startedAt', direction: 'desc'}]),
            ]),
        ),
      S.documentTypeListItem('newsletterSubscriber').title('Newsletter'),
      S.divider(),
      S.documentTypeListItem('event').title('Événements'),
      S.documentTypeListItem('mediaItem').title('Médias'),
      S.documentTypeListItem('page').title('Pages (conditions, confidentialité…)'),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (item) =>
          ![
            'event',
            'mediaItem',
            'page',
            'visitSlot',
            'visitRequest',
            'eventRegistration',
            'capacityCounter',
            'donation',
            'inquiry',
            'newsletterSubscriber',
            'translation.metadata',
          ].includes(item.getId() ?? ''),
      ),
    ])
}
