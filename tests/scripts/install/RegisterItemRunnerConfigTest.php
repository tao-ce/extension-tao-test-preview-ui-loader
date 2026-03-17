<?php

// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

namespace oat\taoTestPreviewUILoader\Tests\scripts\install;

use oat\oatbox\reporting\Report;
use oat\oatbox\service\ConfigurableService;
use oat\oatbox\service\ServiceManager;
use oat\tao\model\ClientLibConfigRegistry;
use PHPUnit\Framework\TestCase;

class RegisterItemRunnerConfigTest extends TestCase
{
    private ClientLibConfigRegistry $clientLibConfigRegistryMock;
    private ConfigurableService $registryMock;
    private ServiceManager $serviceManagerMock;
    private RegisterItemRunnerConfigTester $sut;

    private static array $defaultModuleConfig = [
        'elements' => [
            'HottextInteraction' => [
                'qtiClassesOverride' => [
                    'tao-control-styling-hidden'
                ]
            ],
            'HotspotInteraction' => [
                'qtiClassesOverride' => [
                    'qti-unselected-hidden'
                ]
            ],
            'GraphicGapMatchInteraction' => [
                'qtiClassesOverride' => [
                    'qti-unselected-hidden'
                ]
            ],
            'Include' => [
                'qtiClassesOverride' => [
                    'tao-immediate-scroll'
                ]
            ],
            'ExtendedTextInteraction' => [
                'propertyOverride' => [
                    'dataAttrs' => [
                        'data-image-upload' => true,
                        'data-word-count' => true
                    ],
                    'uploadServiceType' => 'sandbox'
                ]
            ],
            'UploadInteraction' => [
                'propertyOverride' => [
                    'maxSize' => 500000000,
                    'timeout' => 1800000
                ]
            ]
        ]
    ];

    protected function setUp(): void
    {
        if (!defined('CONFIG_PATH')) {
            define('CONFIG_PATH', 'tao/config');
        }

        if (!defined('EXTENSION_PATH')) {
            define('EXTENSION_PATH', 'tao/generis/common/ext');
        }

        $this->registryMock = $this->createMock(ConfigurableService::class);
        $this->serviceManagerMock = $this->createMock(ServiceManager::class);
        $this->clientLibConfigRegistryMock = $this->createMock(ClientLibConfigRegistry::class);

        $this->sut = $this
            ->getMockBuilder(RegisterItemRunnerConfigTester::class)
            ->onlyMethods(
                ['getServiceManager']
            )
            ->getMock();

        $this->sut->setClientLibConfigRegistry($this->clientLibConfigRegistryMock);
    }

    /**
     * @covers \oat\taoTestPreviewUILoader\scripts\install\RegisterItemRunnerConfig::__invoke
     * @covers \oat\taoTestPreviewUILoader\scripts\install\RegisterItemRunnerConfig::__construct
     * @covers \oat\taoTestPreviewUILoader\scripts\install\RegisterItemRunnerConfig::setClientLibConfigRegistry
     *
     * @dataProvider provideInvokeData
     */
    public function testInvoke(array $expectedModuleConfig): void
    {
        $this
            ->sut
            ->expects(self::once())
            ->method('getServiceManager')
            ->willReturn($this->serviceManagerMock);

        $this
            ->serviceManagerMock
            ->expects(self::once())
            ->method('get')
            ->with('tao/client_lib_config_registry')
            ->willReturn($this->registryMock);

        $this
            ->registryMock
            ->expects(self::once())
            ->method('getOption')
            ->with('config')
            ->willReturn(
                [
                    'taoTestPreviewUILoader/previewer/runner/config/itemRunnerConfig' =>
                        [
                            'elements' => [
                                'GraphicGapMatchInteraction' => [
                                    'qtiClassesOverride' => [
                                        'qti-resizable-choice'
                                    ]
                                ],
                            ]
                        ]
                ]
            );

        $this
            ->clientLibConfigRegistryMock
            ->expects(self::once())
            ->method('register')
            ->with('taoTestPreviewUILoader/previewer/runner/config/itemRunnerConfig', $expectedModuleConfig);

        $expectedReport = Report::createSuccess(
            sprintf(
                "Item Runner Config has been registered for Test Previewer UI Loader.\n%s",
                json_encode($expectedModuleConfig, JSON_PRETTY_PRINT)
            )
        );
        $actualReport = ($this->sut)();

        $this->assertEquals(
            $expectedReport,
            $actualReport
        );
    }

    public function provideInvokeData(): array
    {
        return [
            [
                [
                    'elements' => [
                        'HottextInteraction' => [
                            'qtiClassesOverride' => [
                                'tao-control-styling-hidden'
                            ]
                        ],
                        'HotspotInteraction' => [
                            'qtiClassesOverride' => [
                                'qti-unselected-hidden'
                            ]
                        ],
                        'GraphicGapMatchInteraction' => [
                            'qtiClassesOverride' => [
                                'qti-resizable-choice',
                                'qti-unselected-hidden'
                            ]

                        ],
                        'Include' => [
                            'qtiClassesOverride' => [
                                'tao-immediate-scroll'
                            ]
                        ],
                        'ExtendedTextInteraction' => [
                            'propertyOverride' => [
                                'dataAttrs' => [
                                    'data-image-upload' => true,
                                    'data-word-count' => true
                                ],
                                'uploadServiceType' => 'sandbox'
                            ]
                        ],
                        'UploadInteraction' => [
                            'propertyOverride' => [
                                'maxSize' => 500000000,
                                'timeout' => 1800000
                            ]
                        ],
                    ]
                ]
            ]
        ];
    }
}
