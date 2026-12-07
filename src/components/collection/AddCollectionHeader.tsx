import PageHeader from '@/components/common/PageHeader';

type Props = {
  title: string;
  onBack: () => void;
};

const AddCollectionHeader = ({ title, onBack }: Props) => (
  <PageHeader title={title} onBack={onBack} />
);

export default AddCollectionHeader;
