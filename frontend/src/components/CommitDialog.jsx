import { useTranslation } from 'react-i18next';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';

export default function CommitDialog({ visible, onHide, onConfirm, committing, selectionCount }) {
  const { t } = useTranslation();

  return (
    <Dialog
      header={t('myProposals.commitDialogTitle')}
      visible={visible}
      style={{ width: '32rem' }}
      headerStyle={{ padding: '1.25rem 1.5rem' }}
      contentStyle={{ padding: '0 1.5rem 1rem' }}
      onHide={onHide}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', padding: '0.5rem 1.5rem 1rem' }}>
          <Button
            label={t('myProposals.cancel')}
            icon="pi pi-times"
            text
            style={{ fontWeight: 'normal' }}
            disabled={committing}
            onClick={() => onHide()}
          />
          <Button
            label={committing ? t('myProposals.committing') : t('myProposals.commitConfirm')}
            icon="pi pi-check"
            style={{ fontWeight: 'normal' }}
            disabled={committing}
            onClick={onConfirm}
          />
        </div>
      }
    >
      <p>{t('myProposals.commitDialogBody', { count: selectionCount })}</p>
      <p style={{ marginTop: '0.75rem', color: '#a00', fontSize: '0.9rem' }}>
        {t('myProposals.commitDialogWarning')}
      </p>
    </Dialog>
  );
}
