import { PageHeader } from "@/components/PageHeader";

export default function PrivacyPage() {
  return (
    <div className="grid">
      <PageHeader eyebrow="隐私说明" title="你的记录默认只保存在当前浏览器" description="这个测试版不需要注册登录，不接数据库，也不收集用户数据。" />
      <section className="panel">
        <ul className="plain-list">
          <li>本测试版不需要注册登录。</li>
          <li>记录默认只保存在你当前手机或电脑浏览器的 localStorage。</li>
          <li>舌头照片、问卷答案、经期、用药、睡眠和身体状态等信息不会上传服务器。</li>
          <li>如果你清除浏览器缓存、更换设备或换浏览器，记录可能丢失。</li>
          <li>你可以在趋势页点击“清空本地记录”。</li>
          <li>请不要上传或填写他人的隐私信息。</li>
        </ul>
      </section>
      <section className="notice soft">代码中没有接入账号、云数据库、后台管理或外部数据收集。部署到 Vercel 后，网页文件会由 Vercel 提供访问，但你的填写内容仍保存在自己的浏览器里。</section>
    </div>
  );
}
