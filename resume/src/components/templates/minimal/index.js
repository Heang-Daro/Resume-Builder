import React from 'react';
import MinimalTemplate from '../MinimalTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const MinimalTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: MinimalTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  component: MinimalTemplateWrapper,
  config,
  theme: config.theme,
};
