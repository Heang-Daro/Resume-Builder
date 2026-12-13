import React from 'react';
import HeaderBannerTemplate from '../HeaderBannerTemplate.jsx';
import TemplateRenderer from '../TemplateRenderer.jsx';
import config from './config.json';

const HeaderBannerTemplateWrapper = (props) =>
  React.createElement(TemplateRenderer, { component: HeaderBannerTemplate, config, ...props });

export default {
  id: config.id,
  name: config.name,
  component: HeaderBannerTemplateWrapper,
  config,
  theme: config.theme,
};
