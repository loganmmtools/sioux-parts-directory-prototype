<?php
declare(strict_types=1);

namespace MM\SiouxDirectory\Block;

use Magento\Framework\UrlInterface;
use Magento\Framework\View\Element\Template;

class Directory extends Template
{
    public function getDirectoryTitle(): string
    {
        return (string) ($this->getData('directory_title') ?: 'Sioux Replacement Parts');
    }

    /** Supply the exact catalog labels through per-category layout arguments. */
    public function directoryConfig(): array
    {
        $store = $this->_storeManager->getStore();
        $base = rtrim($store->getBaseUrl(UrlInterface::URL_TYPE_MEDIA), '/')
            . '/sioux/' . (int) $store->getId() . '/';

        return [
            'releaseBase' => $base,
            'type' => (string) $this->getData('tool_type'),
            'sub' => (string) $this->getData('tool_subtype'),
        ];
    }
}
