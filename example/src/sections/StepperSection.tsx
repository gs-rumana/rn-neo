import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Pressable, Stepper, Text } from 'rn-neo';

export default function StepperSection() {
  const [lamps, setLamps] = useState(2);
  const [flour, setFlour] = useState(0.5);
  const [guests, setGuests] = useState(9);
  const [temperature, setTemperature] = useState(-1);

  return (
    <>
      <Card style={styles.row}>
        <View style={styles.grow}>
          <Text color="onSurface" fontSize="lg" fontWeight="bold">
            Desk lamp
          </Text>
          <Text color="onSurface">
            {lamps > 0 ? `$${lamps * 45}` : 'Removed'}
          </Text>
        </View>
        {lamps > 0 ? (
          <Stepper
            accessibilityLabel="Desk lamp"
            backgroundColor="background"
            shadow={false}
            min={1}
            value={lamps}
            onChange={setLamps}
            onRemove={() => setLamps(0)}
            removeIcon={<Bin />}
          />
        ) : (
          <Pressable backgroundColor="background" onPress={() => setLamps(1)}>
            <Text fontWeight="bold">Undo</Text>
          </Pressable>
        )}
      </Card>

      <View style={styles.wrap}>
        <Stepper
          accessibilityLabel="Flour"
          size="sm"
          buttonColor="secondary"
          max={5}
          step={0.1}
          value={flour}
          onChange={setFlour}
          formatValue={(value) => `${value} kg`}
        />
        <Stepper
          accessibilityLabel="Temperature"
          size="sm"
          min={-10}
          buttonColor="surface"
          value={temperature}
          onChange={setTemperature}
          formatValue={(value) => `${value}°`}
        />
      </View>

      <Stepper
        accessibilityLabel="Guests"
        size="lg"
        min={1}
        max={12}
        value={guests}
        onChange={setGuests}
      />

      <Stepper
        accessibilityLabel="Sold out item"
        disabled
        value={1}
        onChange={() => {}}
        style={styles.start}
      />
    </>
  );
}

/** A small bin made of views, so the example needs no icon here. */
function Bin() {
  return (
    <View aria-hidden style={styles.bin}>
      <View style={styles.binLid} />
      <View style={styles.binBody} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  grow: {
    flex: 1,
  },
  start: {
    alignSelf: 'flex-start',
  },
  bin: {
    alignItems: 'center',
    gap: 2,
  },
  binLid: {
    width: 16,
    height: 2,
    backgroundColor: '#000000',
  },
  binBody: {
    width: 12,
    height: 13,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: '#000000',
  },
});
