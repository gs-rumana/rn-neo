import { Box, Text, Toggle, ToggleGroup, ToggleGroupItem } from 'rn-neo';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

export default function ToggleSection() {
  const [following, setFollowing] = useState(true);
  const [muted, setMuted] = useState(false);
  const [filters, setFilters] = useState<string[]>(['vegan', 'open']);
  const [period, setPeriod] = useState<string | null>('week');
  const [format, setFormat] = useState<string[]>(['bold']);
  const [list, setList] = useState<string | null>(null);

  return (
    <>
      <Box style={styles.row}>
        <Toggle pressed={following} onChange={setFollowing}>
          {following ? 'Following' : 'Follow'}
        </Toggle>
        <Toggle
          pressed={muted}
          onChange={setMuted}
          activeBackgroundColor="error"
        >
          Mute
        </Toggle>
        <Toggle pressed={false} onChange={() => {}} disabled>
          Disabled
        </Toggle>
      </Box>

      <Text fontWeight="medium">Restaurants</Text>
      <ToggleGroup
        multiple
        value={filters}
        onChange={setFilters}
        size="sm"
        accessibilityLabel="Restaurants"
      >
        <ToggleGroupItem value="vegan">Vegan</ToggleGroupItem>
        <ToggleGroupItem value="open">Open now</ToggleGroupItem>
        <ToggleGroupItem value="near">Under 2 km</ToggleGroupItem>
        <ToggleGroupItem value="rated">4 stars and up</ToggleGroupItem>
        <ToggleGroupItem value="delivery" disabled>
          Delivery
        </ToggleGroupItem>
      </ToggleGroup>

      <Text fontWeight="medium">Sales by</Text>
      <ToggleGroup
        required
        value={period}
        onChange={setPeriod}
        accessibilityLabel="Sales by"
      >
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
        <ToggleGroupItem value="month">Month</ToggleGroupItem>
      </ToggleGroup>

      <Text fontWeight="medium">Format</Text>
      <Box style={styles.row}>
        <ToggleGroup
          multiple
          value={format}
          onChange={setFormat}
          accessibilityLabel="Text style"
        >
          <ToggleGroupItem value="bold" accessibilityLabel="Bold">
            B
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" accessibilityLabel="Italic">
            I
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" accessibilityLabel="Underline">
            U
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup value={list} onChange={setList} accessibilityLabel="List">
          <ToggleGroupItem value="bullets" activeBackgroundColor="secondary">
            Bullets
          </ToggleGroupItem>
          <ToggleGroupItem value="numbers" activeBackgroundColor="secondary">
            Numbers
          </ToggleGroupItem>
        </ToggleGroup>
      </Box>

      <Toggle
        size="lg"
        radius="full"
        pressed={muted}
        onChange={setMuted}
        style={styles.start}
      >
        Large and round
      </Toggle>
    </>
  );
}

const styles = StyleSheet.create({
  start: {
    alignSelf: 'flex-start',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
});
