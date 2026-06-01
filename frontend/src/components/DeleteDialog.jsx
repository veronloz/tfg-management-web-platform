import { useTranslation } from 'react-i18next';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';

export default function DeleteDialog({ visible, onHide, onConfirm, deleting, title }) {
    const { t } = useTranslation();

    return (
        <Dialog
            header={t('myProposals.deleteDialogTitle')}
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
                        disabled={deleting}
                        onClick={() => onHide()}
                    />
                    <Button
                        label={deleting ? t('myProposals.deleting') : t('myProposals.delete')}
                        icon="pi pi-trash"
                        severity="danger"
                        style={{ fontWeight: 'normal' }}
                        disabled={deleting}
                        onClick={onConfirm}
                    />
                </div>
            }
        >
            <p>{t('myProposals.deleteConfirm', { title: title ?? '' })}</p>
        </Dialog>
    )
}