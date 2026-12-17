import { useEffect } from 'react';
import SkeletonList from '../../app/loading/SkeletonList';

interface Props {
  url: string;
}

const SendinnExternalRedirect = ({ url }: Props) => {
  useEffect(() => {
    window.location.replace(url);
  }, [url]);

  return <SkeletonList size={3} />;
};

export { SendinnExternalRedirect };
