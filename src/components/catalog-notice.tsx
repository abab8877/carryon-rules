import type { Catalog } from '@/lib/types';
import { Notice } from '@/components/screen';

export function CatalogNotice({ catalog }: { catalog: Catalog }) {
  if (catalog.source === 'supabase') return null;
  return (
    <Notice tone="warning">
      {catalog.source === 'sample'
        ? '현재는 예시 자료를 표시하고 있습니다. 실제 규정 데이터와 AI 판별은 Supabase 연결 후 사용할 수 있습니다.'
        : 'Supabase에 연결하지 못해 예시 자료를 표시합니다. 최신 운임·노선 기준은 항공사 공식 페이지에서 확인하세요.'}
    </Notice>
  );
}
