import { gapSafe, isChartGap } from '../../../utils/BazaarChartValues'
import { formatAsCoins, getLocalDateAndTime, numberWithThousandsSeparators } from '../../../utils/Formatter'

const ANIMATION_THRESHOLD = 200

function getPriceGraphConfigSingle() {
    return {
        tooltip: {
            trigger: 'axis',
            className: 'priceGraphTooltip',
            axisPointer: {
                type: 'cross',
                crossStyle: {
                    color: '#999'
                },
                label: {
                    formatter: axisObject => {
                        if (axisObject.axisDimension === 'y') {
                            return `${numberWithThousandsSeparators(axisObject.value)}`
                        }
                        return getLocalDateAndTime(new Date(+axisObject.value))
                    }
                }
            }
        },
        legend: {
            top: 0,
            data: [
                'Price (buy)',
                'Min (buy)',
                'Max (buy)',
                'Volume (buy)',
                'Moving (buy)',
                'Price (sell)',
                'Min (sell)',
                'Max (sell)',
                'Volume (sell)',
                'Moving (sell)',
                'Mayors'
            ],
            selected: {
                'Price (buy)': false,
                'Min (buy)': true,
                'Max (buy)': false,
                'Volume (buy)': false,
                'Moving (buy)': false,
                'Price (sell)': false,
                'Min (sell)': false,
                'Max (sell)': true,
                'Volume (sell)': false,
                'Moving (sell)': false,
                Mayors: true
            },
            icon: 'roundRect',
            itemStyle: {},
            inactiveColor: '#545454',
            textStyle: {
                color: 'rgb(255, 255, 255)'
            }
        },
        dataZoom: [
            {
                id: 'dataZoomX',
                type: 'slider',
                xAxisIndex: [0],
                filterMode: 'filter',
                labelFormatter: (index, value) => `${new Date(+value).toLocaleDateString()}`
            }
        ],
        xAxis: [
            {
                type: 'category',
                data: [],
                axisPointer: {
                    type: 'shadow'
                },
                axisLabel: {
                    formatter: value => `${new Date(+value).toLocaleDateString()}`
                }
            }
        ],
        yAxis: [
            {
                type: 'value',
                name: 'Price',
                position: 'left',
                axisLabel: {
                    formatter: formatAsCoins
                },
                min: function ({ min }) {
                    return Math.round(min * 0.9)
                },
                max: function ({ max }) {
                    return Math.round(max * 1.1)
                }
            },
            {
                type: 'value',
                name: 'Number of traded items',
                position: 'right',
                axisLabel: {
                    formatter: (value: number) => numberWithThousandsSeparators(value)
                }
            }
        ],
        series: [
            {
                name: 'Price (buy)',
                type: 'candlestick',
                color: '#22A7F0',
                smooth: true,
                symbol: 'none',
                yAxisIndex: 0,
                lineStyle: {
                    width: 4
                },
                animationThreshold: ANIMATION_THRESHOLD,
                tooltip: {
                    show: true,
                    valueFormatter: value => {
                        if (isChartGap(value)) {
                            return ''
                        }
                        return `${numberWithThousandsSeparators(value)} Coins`
                    }
                },
                itemStyle: {
                    color: '#00da3c',
                    color0: '#ec0000',
                    borderColor: undefined,
                    borderColor0: undefined
                },
                data: [] as (number | string | (number | string)[])[]
            },
            {
                name: 'Min (buy)',
                type: 'line',
                color: '#228B22',
                smooth: true,
                symbol: 'none',
                yAxisIndex: 0,
                animationThreshold: ANIMATION_THRESHOLD,
                tooltip: {
                    show: true,
                    valueFormatter: gapSafe(formatAsCoins)
                },
                data: [] as (number | string | (number | string)[])[]
            },
            {
                name: 'Max (buy)',
                type: 'line',
                color: '#871919',
                symbol: 'none',
                yAxisIndex: 0,
                animationThreshold: ANIMATION_THRESHOLD,
                tooltip: {
                    show: true,
                    valueFormatter: gapSafe(formatAsCoins)
                },
                data: [] as (number | string | (number | string)[])[]
            },
            {
                name: 'Volume (buy)',
                type: 'line',
                color: '#4B0082',
                symbol: 'none',
                yAxisIndex: 1,
                animationThreshold: ANIMATION_THRESHOLD,
                tooltip: {
                    show: true,
                    valueFormatter: gapSafe(numberWithThousandsSeparators)
                },
                data: [] as (number | string | (number | string)[])[]
            },
            {
                name: 'Moving (buy)',
                type: 'line',
                symbol: 'none',
                yAxisIndex: 1,
                animationThreshold: ANIMATION_THRESHOLD,
                tooltip: {
                    show: true,
                    valueFormatter: gapSafe(numberWithThousandsSeparators)
                },
                data: [] as (number | string | (number | string)[])[]
            },
            {
                name: 'Price (sell)',
                type: 'k',
                color: '#32CD32',
                smooth: true,
                symbol: 'none',
                lineStyle: {
                    width: 4
                },
                yAxisIndex: 0,
                animationThreshold: ANIMATION_THRESHOLD,
                tooltip: {
                    show: true,
                    valueFormatter: value => {
                        if (isChartGap(value)) {
                            return ''
                        }
                        return `${numberWithThousandsSeparators(value)} Coins`
                    }
                },
                data: [] as (number | string | (number | string)[])[]
            },
            {
                name: 'Min (sell)',
                type: 'line',
                color: '#228B22',
                smooth: true,
                symbol: 'none',
                yAxisIndex: 0,
                animationThreshold: ANIMATION_THRESHOLD,
                tooltip: {
                    show: true,
                    valueFormatter: gapSafe(formatAsCoins)
                },
                data: [] as (number | string | (number | string)[])[]
            },
            {
                name: 'Max (sell)',
                type: 'line',
                color: '#ea3838',
                smooth: true,
                symbol: 'none',
                yAxisIndex: 0,
                animationThreshold: ANIMATION_THRESHOLD,
                tooltip: {
                    show: true,
                    valueFormatter: gapSafe(formatAsCoins)
                },
                data: [] as (number | string | (number | string)[])[]
            },
            {
                name: 'Volume (sell)',
                type: 'line',
                color: '#C8A2FF',
                smooth: true,
                symbol: 'none',
                yAxisIndex: 1,
                animationThreshold: ANIMATION_THRESHOLD,
                tooltip: {
                    show: true,
                    valueFormatter: gapSafe(numberWithThousandsSeparators)
                },
                data: [] as (number | string | (number | string)[])[]
            },
            {
                name: 'Moving (sell)',
                type: 'line',
                yAxisIndex: 1,
                smooth: true,
                symbol: 'none',
                animationThreshold: ANIMATION_THRESHOLD,
                tooltip: {
                    show: true,
                    valueFormatter: gapSafe(numberWithThousandsSeparators)
                },
                data: [] as (number | string | (number | string)[])[]
            },
            {
                name: 'Mayors',
                type: 'line',
                yAxisIndex: 1,
                color: 'RGBA(31, 97, 141, 0.3)',
                smooth: true,
                symbol: 'none',
                animationThreshold: ANIMATION_THRESHOLD,
                tooltip: {
                    show: true,
                    valueFormatter: gapSafe(numberWithThousandsSeparators)
                },
                data: [] as (number | string | (number | string)[])[]
            }
        ]
    }
}

export default getPriceGraphConfigSingle
