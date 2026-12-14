/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // ฟอนต์ "Prompt" ตามธีม "เขียวการแพทย์" ที่ใช้ร่วมกับ HR Connect / License / U-Bill
        sans: ['Prompt', 'system-ui', 'sans-serif'],
      },
      colors: {
        teal: {
          700: '#0F766E', // สีหลักของกลุ่มระบบ HR Connect
          800: '#0C5F58',
        },
        ink: '#0F2420',
        panel: '#0B3B37', // สีแถบเมนู/sidebar ตามธีม HR Connect
        panelBorder: '#163F3A', // เส้นแบ่งอ่อนภายใน sidebar สีเข้ม
        surface: '#F2F8F6', // สีพื้นหลังหน้าเว็บตามธีม HR Connect
      },
    },
  },
  plugins: [],
};
