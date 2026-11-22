import React from 'react'
import { AddIcon, DeleteIcon, TimeIcon } from '@chakra-ui/icons'
import {
  Badge,
  Box,
  Button,
  Divider,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  IconButton,
  Input,
  Switch,
  Text,
  Tooltip,
  VStack,
  useColorMode,
  useColorModeValue,
} from '@chakra-ui/react'

const OperatingHours = ({ schedule, setSchedule }: any) => {
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  const cardBg = useColorModeValue("white", "darkBrand.100");
  const cardBorder = useColorModeValue("gray.200", "darkBrand.200");
  const headingColor = useColorModeValue("gray.800", "white");
  const textColor = useColorModeValue("gray.700", "gray.100");
  const subtextColor = useColorModeValue("gray.500", "gray.400");
  const dividerColor = useColorModeValue("gray.100", "darkBrand.200");
  const dayClosedBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const dayOpenHoverBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const dayClosedHoverBg = useColorModeValue("gray.100", "whiteAlpha.100");
  const slotBorderColor = useColorModeValue("gray.200", "whiteAlpha.200");
  const slotBgMobile = useColorModeValue("transparent", "whiteAlpha.50");
  const inputBg = useColorModeValue("white", "darkBrand.50");
  const inputBorder = useColorModeValue("gray.200", "whiteAlpha.300");
  const inputColor = useColorModeValue("gray.800", "white");
  const deleteHoverBg = useColorModeValue("red.50", "whiteAlpha.200");

  const handleToggleDay = (index: number) => {
    const newSchedule = [...schedule]
    newSchedule[index].isOpen = !newSchedule[index].isOpen
    setSchedule(newSchedule)
  }

  const handleAddSlot = (dayIndex: number) => {
    const newSchedule = [...schedule]
    newSchedule[dayIndex].slots.push({ start: '', end: '' })
    setSchedule(newSchedule)
  }

  const handleRemoveSlot = (dayIndex: number, slotIndex: number) => {
    const newSchedule = [...schedule]
    newSchedule[dayIndex].slots.splice(slotIndex, 1)
    setSchedule(newSchedule)
  }

  const handleTimeChange = (dayIndex: number, slotIndex: number, field: string, value: string) => {
    const newSchedule = [...schedule]
    newSchedule[dayIndex].slots[slotIndex][field] = value
    setSchedule(newSchedule)
  }

  return (
    <Box
      w="100%"
      p={{ base: 3, md: 5 }}
      bg={cardBg}
      borderRadius={{ base: "lg", md: "xl" }}
      borderWidth="1px"
      borderColor={cardBorder}
      shadow="sm"
    >
      {/* Header */}
      <Flex justify="space-between" align="center" mb={3} pb={3} borderBottomWidth="1px" borderColor={dividerColor}>
        <Box>
          <HStack mb={1}>
            <TimeIcon color="teal.400" boxSize={4} />
            <Heading size={{ base: "sm", md: "md" }} color={headingColor}>Operating hours</Heading>
          </HStack>
          <Text fontSize="xs" color={subtextColor}>
            Set your weekly availability and appointment time slots.
          </Text>
        </Box>
      </Flex>

      {/* Schedule List */}
      <VStack spacing={0} align="stretch" divider={<Divider borderColor={dividerColor} />}>
        {schedule.map((dayData: any, dayIndex: number) => (
          <Flex 
            key={dayData.day} 
            py={{ base: 3, md: 4 }}
            direction={{ base: 'column', md: 'row' }} 
            align={{ base: 'flex-start', md: 'flex-start' }}
            bg={dayData.isOpen ? 'transparent' : dayClosedBg}
            _hover={{ bg: dayData.isOpen ? dayOpenHoverBg : dayClosedHoverBg }}
            transition="background 0.2s"
            borderRadius="md"
            px={{ base: 2, md: 4 }}
            mx={{ base: -2, md: -4 }}
          >
            {/* Left Column: Day Toggle */}
            <Flex width={{ base: '100%', md: '200px' }} align="center" mb={{ base: 3, md: 0 }}>
              <Switch
                isChecked={dayData.isOpen} 
                onChange={() => handleToggleDay(dayIndex)} 
                colorScheme="green"
                mr={{ base: 3, md: 4 }}
                size="md"
              />
              <Box>
                <Text fontWeight="bold" color={textColor}>{dayData.day}</Text>
                <Badge 
                  colorScheme={dayData.isOpen ? "green" : "red"} 
                  variant="subtle" 
                  fontSize="0.65rem"
                >
                  {dayData.isOpen ? "OPEN" : "CLOSED"}
                </Badge>
              </Box>
            </Flex>

            {/* Right Column: Time Slots */}
            <Box flex={1} width="100%">
              {dayData.isOpen ? (
                <VStack align="stretch" spacing={3}>
                  {dayData.slots.map((slot: any, slotIndex: number) => (
                    <Flex
                      key={slotIndex}
                      direction={{ base: "column", md: "row" }}
                      gap={{ base: 2, md: 3 }}
                      align={{ base: "stretch", md: "flex-end" }}
                      w="100%"
                      p={{ base: 2.5, md: 0 }}
                      bg={{ base: slotBgMobile, md: "transparent" }}
                      border={{ base: "1px solid", md: "none" }}
                      borderColor={{ base: slotBorderColor, md: "transparent" }}
                      borderRadius="lg"
                    >
                      <FormControl flex={1} minW={0} maxW={{ md: "150px" }}>
                        {slotIndex === 0 && (
                          <FormLabel fontSize="10px" color={subtextColor} mb={1} textTransform="uppercase" fontWeight="bold">
                            Opens at
                          </FormLabel>
                        )}
                        <Input 
                          type="time" 
                          size="sm"
                          bg={inputBg}
                          borderColor={inputBorder}
                          color={inputColor}
                          minW={0}
                          minH="40px"
                          borderRadius="md"
                          sx={{
                            colorScheme: isDark ? "dark" : "light",
                          }}
                          value={slot.start} 
                          onChange={(e) => handleTimeChange(dayIndex, slotIndex, 'start', e.target.value)}
                        />
                      </FormControl>
                      
                      <Text display={{ base: "none", md: "block" }} pb={2} color={subtextColor} fontSize="xs">to</Text>

                      <FormControl flex={1} minW={0} maxW={{ md: "150px" }}>
                        {slotIndex === 0 && (
                          <FormLabel fontSize="10px" color={subtextColor} mb={1} textTransform="uppercase" fontWeight="bold">
                            Closes at
                          </FormLabel>
                        )}
                        <Input 
                          type="time" 
                          size="sm"
                          bg={inputBg}
                          borderColor={inputBorder}
                          color={inputColor}
                          minW={0}
                          minH="40px"
                          borderRadius="md"
                          sx={{
                            colorScheme: isDark ? "dark" : "light",
                          }}
                          value={slot.end}
                          onChange={(e) => handleTimeChange(dayIndex, slotIndex, 'end', e.target.value)}
                        />
                      </FormControl>

                      <Tooltip label="Remove this shift" hasArrow>
                        <IconButton
                          aria-label="Remove slot"
                          icon={<DeleteIcon />}
                          size="sm"
                          minW="40px"
                          minH="40px"
                          variant="ghost"
                          colorScheme="red"
                          opacity={0.7}
                          _hover={{ opacity: 1, bg: deleteHoverBg }}
                          mb={0}
                          alignSelf={{ base: "flex-end", md: "auto" }}
                          onClick={() => handleRemoveSlot(dayIndex, slotIndex)}
                          isDisabled={dayData.slots.length === 1 && slotIndex === 0} 
                        />
                      </Tooltip>
                    </Flex>
                  ))}

                  {/* Add Slot Button */}
                  <Button
                    size="sm"
                    leftIcon={<AddIcon />}
                    variant="link"
                    colorScheme="teal"
                    alignSelf="flex-start"
                    mt={1}
                    minH="36px"
                    onClick={() => handleAddSlot(dayIndex)}
                  >
                    Add split shift
                  </Button>
                </VStack>
              ) : (
                <Flex h="100%" align="center">
                  <Text fontSize="sm" color={subtextColor} fontStyle="italic">
                    Not accepting appointments on this day.
                  </Text>
                </Flex>
              )}
            </Box>
          </Flex>
        ))}
      </VStack>
    </Box>
  )
}

export default OperatingHours
