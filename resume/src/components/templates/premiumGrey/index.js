import React from 'react';
import PremiumGreyTemplate from '../PremiumGreyTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const PremiumGreyTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: PremiumGreyTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  component: PremiumGreyTemplateWrapper,
  config,
  theme: config.theme,
};
