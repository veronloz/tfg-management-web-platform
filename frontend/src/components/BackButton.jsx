import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import styles from './BackButton.module.css';

function BackButton() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <button className={styles.btn} onClick={() => navigate(-1)}>
      <i className="pi pi-arrow-left" />
      {t('common.back')}
    </button>
  );
}

export default BackButton;
