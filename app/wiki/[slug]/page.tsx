import { promises as fs } from 'fs'
import path from 'path'
import { MDXRemote } from 'next-mdx-remote/rsc'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import remarkGfm from 'remark-gfm'
import { notFound } from 'next/navigation'
import matter from 'gray-matter'
import { getHeadMetadata, getCanonicalUrl } from '../../../utils/SSRUtils'
import TimezoneDetect from '../../../components/TimezoneDetect/TimezoneDetect'
import ApiAccessStatus from '../../../components/ApiAccessStatus/ApiAccessStatus'
import ColorFilterDemo from '../../../components/FilterElement/FilterElements/ColorFilterDemo'

const docsDirectory = path.join(process.cwd(), 'app/wiki/docs')

async function getDoc(slug: string) {
    const filePath = path.join(docsDirectory, `${slug}.md`)
    try {
        const fileContent = await fs.readFile(filePath, 'utf8')
        const { content, data } = matter(fileContent)
        return { content, data, slug }
    } catch {
        return null
    }
}

export default async function WikiPage(props) {
    const params = await props.params
    const slug = params.slug
    const doc = await getDoc(slug)

    if (!doc) {
        notFound()
    }

    return (
        <article>
            {/* most documents bring their own title */}
            {/^\s*# /.test(doc.content) ? null : <h1>{doc.data.title || doc.slug.replace(/-/g, ' ')}</h1>}
            <MDXRemote
                source={doc.content}
                options={{
                    mdxOptions: {
                        remarkPlugins: [remarkGfm],
                        rehypePlugins: [rehypeSlug, rehypeAutolinkHeadings]
                    }
                }}
                components={{ TimezoneDetect, ApiAccessStatus, ColorFilterDemo }}
            />
        </article>
    )
}

export async function generateStaticParams() {
    const fileNames = await fs.readdir(docsDirectory)
    return fileNames.map(fileName => ({
        slug: fileName.replace(/\.md?$/, '')
    }))
}

export async function generateMetadata(props) {
    const params = await props.params
    const doc = await getDoc(params.slug)
    if (!doc) {
        return {}
    }
    return getHeadMetadata(
        doc.data.title || doc.slug.replace(/-/g, ' '),
        doc.data.description || `Learn about ${doc.slug.replace(/-/g, ' ')} on SkyCofl`,
        undefined,
        [],
        undefined,
        getCanonicalUrl(`/wiki/${params.slug}`)
    )
}
