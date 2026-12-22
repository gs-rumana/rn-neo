import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Badge,
  Box,
  Card,
  Carousel,
  type CarouselRef,
  type NeoBgColor,
  Pressable,
  Text,
} from 'rn-neo';

const LAMPS: { name: string; price: string; color: NeoBgColor }[] = [
  { name: 'Desk lamp', price: '€49', color: 'primary' },
  { name: 'Floor lamp', price: '€129', color: 'secondary' },
  { name: 'Clip light', price: '€19', color: 'success' },
  { name: 'Lantern', price: '€35', color: 'warning' },
];

const TIPS = [
  'Swipe to see how it works.',
  'Save what you like for later.',
  'Turn on alerts to hear about price drops.',
];

export default function CarouselSection() {
  const carousel = useRef<CarouselRef>(null);
  const [tip, setTip] = useState(0);
  const [added, setAdded] = useState<string[]>([]);

  return (
    <View style={styles.section}>
      <Text fontWeight="bold">Dots and arrows</Text>
      <Carousel
        accessibilityLabel="Tips"
        arrows
        onIndexChange={setTip}
        ref={carousel}
      >
        {TIPS.map((text, index) => (
          <Card key={text} padding="xl" style={styles.tip}>
            <Badge backgroundColor="secondary">{`Tip ${index + 1}`}</Badge>
            <Text color="onSurface" fontSize="xl" fontWeight="bold">
              {text}
            </Text>
          </Card>
        ))}
      </Carousel>
      {tip === TIPS.length - 1 ? (
        <Pressable
          backgroundColor="surface"
          onPress={() => carousel.current?.scrollTo(0)}
        >
          <Text color="onSurface">Back to the first tip</Text>
        </Pressable>
      ) : null}

      <Text fontWeight="bold">With the next slide peeking in</Text>
      <Carousel
        accessibilityLabel="Lamps"
        peek={72}
        defaultIndex={1}
        activeColor="secondary"
      >
        {LAMPS.map(({ name, price, color }) => (
          <Card key={name} style={styles.lamp}>
            <Box border backgroundColor={color} style={styles.picture} />
            <Text color="onSurface" fontWeight="bold">
              {name}
            </Text>
            <View style={styles.row}>
              <Text color="onSurface">{price}</Text>
              <Pressable
                accessibilityLabel={`Add ${name}`}
                paddingVertical="sm"
                onPress={() => setAdded((names) => [...names, name])}
              >
                <Text color="onPrimary">
                  {added.includes(name) ? 'Added' : 'Add'}
                </Text>
              </Pressable>
            </View>
          </Card>
        ))}
      </Carousel>

      <Text fontWeight="bold">More slides than dots fit</Text>
      <Carousel accessibilityLabel="Days" arrows>
        {Array.from({ length: 12 }, (_, index) => (
          <Card key={index} paddingVertical={32} style={styles.day}>
            <Text color="onSurface" fontSize="2xl" fontWeight="bold">
              {`Day ${index + 1}`}
            </Text>
          </Card>
        ))}
      </Carousel>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 12,
  },
  tip: {
    flexGrow: 1,
    alignItems: 'flex-start',
    gap: 12,
  },
  lamp: {
    gap: 8,
  },
  picture: {
    height: 120,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  day: {
    alignItems: 'center',
  },
});
