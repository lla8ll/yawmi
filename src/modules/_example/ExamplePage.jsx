import { useState } from 'react'
import { Puzzle, Plus } from 'lucide-react'
import { Page, Card, Button, Input, DeleteButton, Empty } from '../../components/ui.jsx'
import { useCollection } from '../../core/storage.js'

export default function ExamplePage({ module }) {
  // useCollection(مساحة التخزين، المفتاح) يحفظ القائمة في localStorage تلقائيًا
  const { items, add, remove } = useCollection(module.storage, 'items', [])
  const [text, setText] = useState('')
  return (
    <Page title={module.title} subtitle="قالب إضافة — عدّل هذا الملف كما تشاء" icon={Puzzle} accent={module.color} back="/">
      <form className="flex gap-2 mb-4" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { add({ text: text.trim() }); setText('') } }}>
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="أضف عنصرًا…" aria-label="عنصر جديد" />
        <Button type="submit" aria-label="إضافة" className="shrink-0 w-11 px-0"><Plus size={20} /></Button>
      </form>
      <div className="space-y-2">
        {items.map((i) => (
          <Card key={i.id} className="p-3 flex items-center gap-2"><span className="flex-1 font-bold">{i.text}</span><DeleteButton label="" onConfirm={() => remove(i.id)} /></Card>
        ))}
      </div>
      {items.length === 0 && <Empty icon={Puzzle} title="إضافتك جاهزة" text="هذا قسم فارغ للتجربة. افتح src/modules/_example وابدأ البناء." />}
    </Page>
  )
}
