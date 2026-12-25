import React from 'react';
import PremiumTealTemplate from '../PremiumTealTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const PremiumTealTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: PremiumTealTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  thumbnail: '/thumbnails/premiumTeal.png',
  component: PremiumTealTemplateWrapper,
  config,
  theme: config.theme,
};
