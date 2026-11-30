import site from "@/data/site.json";

export default function ContactForm() {
  return <form action={`mailto:${site.contact.email}`} method="post" encType="text/plain" className="grid gap-4 rounded border border-neutral-200 bg-neutral-50 p-5 md:p-7">
    <h2 className="text-xl font-semibold text-neutral-900">Gửi yêu cầu tư vấn</h2>
    <label className="grid gap-1 text-sm">Họ và tên<input required name="name" autoComplete="name" className="rounded border border-neutral-300 bg-white px-3 py-2"/></label>
    <label className="grid gap-1 text-sm">Số điện thoại<input required name="phone" type="tel" autoComplete="tel" className="rounded border border-neutral-300 bg-white px-3 py-2"/></label>
    <label className="grid gap-1 text-sm">Nội dung<textarea required name="message" rows={4} className="rounded border border-neutral-300 bg-white px-3 py-2"/></label>
    <button className="rounded bg-neutral-900 px-5 py-3 font-semibold text-white hover:bg-neutral-700">Gửi thông tin</button>
  </form>;
}
