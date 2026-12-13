import React, { useMemo } from 'react';
import ResumeThumbnailCard from './ResumeThumbnailCard';
import { RESUME_TEMPLATES } from './templates/index.js';

const TemplateGallery = ({ activeId, onSelect, onPreview, data, customization }) => {
  // memoize the list so it doesn't re-create on every render
  const templates = useMemo(() => RESUME_TEMPLATES, []);

  return (
    <div className="w-full py-3">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {templates.map((t) => (
          <ResumeThumbnailCard
            key={t.id}
            template={t}
            isActive={t.id === activeId}
            onSelect={onSelect}
            onPreview={onPreview}
            data={data}
            customization={customization}
          />
        ))}
      </div>
    </div>
  );
};

export default React.memo(TemplateGallery);
