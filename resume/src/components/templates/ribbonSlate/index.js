import React from 'react';
import RibbonSlateTemplate from '../RibbonSlateTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const RibbonSlateTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: RibbonSlateTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  thumbnail: '/thumbnails/ribbonSlate.png',
  component: RibbonSlateTemplateWrapper,
  config,
  theme: config.theme,
};
