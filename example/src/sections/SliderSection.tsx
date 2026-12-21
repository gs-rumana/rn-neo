import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Slider, Text } from 'rn-neo';

export default function SliderSection() {
  const [price, setPrice] = useState(120);
  const [applied, setApplied] = useState(120);
  const [volume, setVolume] = useState(0.4);
  const [rating, setRating] = useState(3);

  return (
    <>
      <Card style={styles.card}>
        <View style={styles.row}>
          <Text color="onSurface" fontWeight="bold" fontSize="lg">
            Max price
          </Text>
          <Text color="onSurface" fontWeight="bold" fontSize="lg">
            ${price}
          </Text>
        </View>
        <Slider
          accessibilityLabel="Max price"
          backgroundColor="background"
          min={20}
          max={300}
          step={5}
          value={price}
          onChange={setPrice}
          onChangeEnd={setApplied}
          formatValue={(value) => `${value} dollars`}
        />
        <Text color="onSurface">Showing lamps up to ${applied}</Text>
      </Card>

      <View style={styles.row}>
        <Text>Volume</Text>
        <Slider
          accessibilityLabel="Volume"
          size="sm"
          radius="full"
          fillColor="secondary"
          thumbColor="background"
          value={volume}
          onChange={setVolume}
          style={styles.grow}
        />
        <Text style={styles.number}>{Math.round(volume * 100)}</Text>
      </View>

      <Slider
        accessibilityLabel="Rating"
        size="lg"
        min={1}
        max={5}
        step={1}
        value={rating}
        onChange={setRating}
      />

      <Slider
        accessibilityLabel="Brightness"
        disabled
        value={0.65}
        onChange={() => {}}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  grow: {
    flex: 1,
  },
  number: {
    minWidth: 28,
    textAlign: 'right',
  },
});
