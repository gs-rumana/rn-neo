import { Badge, Box, RadioGroup, RadioGroupItem, Text } from 'rn-neo';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

const PLANS = [
  { id: 'solo', name: 'Solo', price: 0, note: 'One project, no team' },
  { id: 'team', name: 'Team', price: 12, note: 'Up to 10 people' },
  { id: 'studio', name: 'Studio', price: 29, note: 'Unlimited people' },
] as const;

export default function RadioGroupSection() {
  const [shipping, setShipping] = useState('standard');
  const [seats, setSeats] = useState<number | null>(null);
  const [plan, setPlan] = useState<(typeof PLANS)[number]['id']>('team');

  return (
    <>
      <RadioGroup
        value={shipping}
        onChange={setShipping}
        accessibilityLabel="Shipping"
      >
        <RadioGroupItem
          value="standard"
          label="Standard"
          description="Free, 3 to 5 days"
        />
        <RadioGroupItem
          value="express"
          label="Express"
          description="$12, arrives tomorrow if you order before 4 pm"
        />
        <RadioGroupItem
          value="pickup"
          label="Pick up in store"
          description="Closed until Monday"
          disabled
        />
      </RadioGroup>

      <RadioGroup
        value={plan}
        onChange={setPlan}
        accessibilityLabel="Plan"
        marginTop="md"
      >
        {PLANS.map(({ id, name, price, note }) => (
          <RadioGroupItem key={id} value={id}>
            {({ selected }) => (
              <Box
                border
                shadow={selected}
                backgroundColor={selected ? 'primary' : 'surface'}
                padding="lg"
                style={styles.plan}
              >
                <Box style={styles.fill}>
                  <Text
                    color={selected ? 'onPrimary' : 'onSurface'}
                    fontSize="lg"
                    fontWeight="bold"
                  >
                    {name}
                  </Text>
                  <Text color={selected ? 'onPrimary' : 'onSurface'}>
                    {note}
                  </Text>
                </Box>
                <Badge
                  backgroundColor="secondary"
                  style={styles.price}
                >{`$${price} / month`}</Badge>
              </Box>
            )}
          </RadioGroupItem>
        ))}
      </RadioGroup>

      <RadioGroup
        value={seats}
        onChange={setSeats}
        accessibilityLabel="Seats"
        marginTop="md"
      >
        <RadioGroupItem value={1} label="1 seat" size="sm" />
        <RadioGroupItem value={5} label="5 seats" />
        <RadioGroupItem
          value={10}
          label="10 seats"
          size="lg"
          activeBackgroundColor="secondary"
        />
      </RadioGroup>
    </>
  );
}

const styles = StyleSheet.create({
  price: {
    alignSelf: 'center',
  },
  fill: {
    flex: 1,
  },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
