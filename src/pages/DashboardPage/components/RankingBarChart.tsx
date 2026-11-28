import { Box } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard } from './ChartCard';

export interface RankingItem {
  name: string;
  total: number;
}

interface RankingBarChartProps {
  title: string;
  subtitle?: string;
  data: RankingItem[];
  barColor: string;
  gridColor: string;
  textColor: string;
  surfaceColor: string;
  borderColor: string;
  onItemClick?: (item: RankingItem) => void;
}

function truncateLabel(value: string, max = 24): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

export function RankingBarChart({
  title,
  subtitle,
  data,
  barColor,
  gridColor,
  textColor,
  surfaceColor,
  borderColor,
  onItemClick,
}: RankingBarChartProps) {
  const isMobile = useMediaQuery('(max-width: 48em)');
  const chartHeight = Math.max(220, Math.min(data.length * 36 + 32, 380));
  const yAxisWidth = isMobile ? 110 : 150;
  const maxLabelChars = isMobile ? 16 : 24;

  return (
    <ChartCard title={title} subtitle={subtitle} isEmpty={data.length === 0}>
      <Box h={chartHeight} mt="xs">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
            <XAxis type="number" allowDecimals={false} stroke={textColor} fontSize={12} />
            <YAxis
              type="category"
              dataKey="name"
              width={yAxisWidth}
              stroke={textColor}
              fontSize={12}
              tickFormatter={(val: string) => truncateLabel(val, maxLabelChars)}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: surfaceColor,
                borderColor,
                borderRadius: 8,
                color: textColor,
              }}
            />
            <Bar
              dataKey="total"
              name="TCCs"
              fill={barColor}
              radius={[0, 4, 4, 0]}
              style={onItemClick ? { cursor: 'pointer' } : undefined}
              onClick={
                onItemClick
                  ? (entry) => {
                      const payload = entry?.payload as RankingItem | undefined;
                      if (payload) onItemClick(payload);
                    }
                  : undefined
              }
            />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </ChartCard>
  );
}
