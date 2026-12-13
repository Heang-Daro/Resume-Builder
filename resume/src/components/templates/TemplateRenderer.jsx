import React from 'react';

const TemplateRenderer = ({ component: Component, config = {}, data, template, ...props }) => {
  const resolvedConfig = config || {};

  const templateProps = {
    ...props,
    data,
    template,
    templateConfig: resolvedConfig,
    fontFamily: props.fontFamily || resolvedConfig.font?.family || 'Calibri',
    accentColor: props.accentColor || resolvedConfig.colors?.primary || '#9333ea',
    bg_image: props.bg_image || resolvedConfig.background?.color || '#ffffff',
    shape_image: props.shape_image || resolvedConfig.shapes?.[0]?.shape || 'rounded-full',
    layoutStyle: props.layoutStyle || resolvedConfig.layout?.style || 'Classic',
  };

  return <Component {...templateProps} />;
};

export default React.memo(TemplateRenderer);
