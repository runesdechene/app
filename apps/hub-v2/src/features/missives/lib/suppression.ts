/** La question posée avant de supprimer : elle dit ce qui se passera, selon l'état de la Missive. */
export function confirmerSuppression(objet: string, etat: 'brouillon' | 'programmee' | 'envoyee'): boolean {
  const suite = {
    brouillon: 'Ce brouillon sera effacé pour de bon.',
    programmee: 'Son envoi sera annulé et elle sera effacée pour de bon.',
    envoyee: 'Elle quittera « Les envois ». La trace de ses destinataires est gardée.',
  }[etat]
  return window.confirm(`Supprimer « ${objet || 'Sans objet'} » ?\n${suite}`)
}
