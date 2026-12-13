import React from 'react';

const TemplatePreview = ({ activeComponent, data, customization, templateDefinition, layoutWidth, layoutHeight }) => {
  const Active = activeComponent;
  const templateConfig = customization?.templateConfig || templateDefinition?.config || {};
  const pageMargin = Number(customization?.pageMargin || 20);

  return (
    <div className="w-full flex justify-center py-6">
      <div className="rounded-3xl bg-[#e5e7eb] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.08)]">
        <div
          className="rounded-2xl border border-gray-300 bg-white"
          style={{ width: layoutWidth, minHeight: layoutHeight, overflow: 'visible' }}
        >
          <div style={{ width: layoutWidth, minHeight: layoutHeight }}>
            <div
              style={{
                fontFamily: customization.fontFamily || undefined,
                width: '100%',
                boxSizing: 'border-box',
                padding: pageMargin,
              }}
            >
              <Active
                data={data}
                template={templateDefinition || data?.template}
                templateConfig={templateConfig}
                pageMargin={pageMargin}
                {...customization}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(TemplatePreview);
