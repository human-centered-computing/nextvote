[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Kurmancî](README.ku.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

# NextVote — جمع المعلومات الجماعية والقرارات الجماعية


> تم إعداد هذا المستودع الخاص استنادًا إلى مواصفات إطار العمل. يتطلب التنفيذ والإصدار والجاهزية التشغيلية مراجعة مستقلة. وتُحفظ المواد الأصلية وسجلها في إطار العمل.
>
> [المواصفات المصدرية](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextVote/README.ar.md) · [التخطيط والتحليل](https://github.com/human-centered-computing/nextroadmap/tree/main/NextVote)

> **معيار التوطين:** الإنجليزية هي اللغة المرجعية والافتراضية والاحتياطية؛ والألمانية والتركية والعربية ترجمات إلزامية قابلة للاختيار. يجوز الاحتفاظ باللغات الإضافية الموجودة. راجع [سياسة HCC](https://github.com/human-centered-computing/.github/blob/main/POLICIES.md#10-multilingual-and-universal-design).

## المستودع واعتماديات الوحدات

- **مستودع المنتج المستقل:** [NextVote](https://github.com/human-centered-computing/nextvote)
- [دليل مستودعات إطار العمل](https://github.com/human-centered-computing/nextlife-framework/blob/main/README.ar.md)

**الوحدات والمستودعات المرتبطة (مراجع تصميمية وليست دليلًا على تكامل عامل):**

- [NextID](https://github.com/human-centered-computing/nextid) · [مواصفات إطار العمل](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextID/README.ar.md)
- [NextRole](https://github.com/human-centered-computing/nextrole) · [مواصفات إطار العمل](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextRole/README.ar.md)
- [NextResult](https://github.com/human-centered-computing/nextresult) · [مواصفات إطار العمل](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/README.ar.md)
- [NextForm](https://github.com/human-centered-computing/nextform) · [مواصفات إطار العمل](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextForm/README.ar.md)

## الغرض

NextVote هو تطبيق NextLife المقترح لـ **جمع معلومات منظمة من مجموعة محددة**، وعند الاقتضاء **الحصول على أصوات أو قرارات مخولة من أفراد أو مجموعات مؤهلة**. يدعم نمطين مختلفين:

1. **المعلومات الجماعية / التشاور:** جمع الأسئلة المشتركة والاستبيانات وتقييمات الحاجة والتجارب والتصورات الجماعية من مجتمع محدد أو مشاركين مختارين. قد تسترشد بها تحسينات الخدمات والتقييمات المتمحورة حول الإنسان. نتيجة الاستبيان **ليست** قرارًا ملزمًا قانونيًا تلقائيًا.
2. **التصويت / القرار:** طرح سؤال وخيارات محددة لفرد أو مجموعة مؤهلة قانونيًا وفق قواعد معلنة للأهلية والنطاق والإجراءات والسرية والنصاب والأثر الملزم والتحقق من النتائج والاستئناف. لا يمكن تفويض الصلاحية المؤسسية لمجرد إتاحة اقتراع إلكتروني.

## العلاقة مع NextVoice وNextResult

| المدخل أو النتيجة | المسؤول المقترح |
| --- | --- |
| فرد يقدم مشكلة أو حلًا أو قياس أثر شخصي | [NextVoice](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextVoice/README.md) |
| استطلاع مجموعة محددة في جولة منسقة | **NextVote — وضع المعلومات** |
| أعضاء مؤهلون يعبرون عن تفضيل أو قرار رسمي/استشاري | **NextVote — وضع القرار** |
| دمج أدلة فردية وجماعية قانونية وملائمة مع سجلات التنفيذ لتقييم الأثر الفعلي على حياة الناس | [NextResult](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/README.md) |

قد تشمل المعلومات الجماعية التي يجمعها NextVote قياسات **قبل التدخل وبعده**. وثّق المجتمع وطريقة الاختيار وعدم الاستجابة وإصدار الاستبيان والفترة وتوزيع الإجابات والتحيز. **لا تعامل مجموعة مستجيبين ملائمة على أنها ممثلة دون دليل.**

## البيانات والقانون والضمانات

للنمطين **قواعد وصول مختلفة**: قد تكون الاستبيانات الجماعية سرية أو مستعارة الهوية وفق غرض مشروع؛ حيث تنطبق سرية الاقتراع لا تُربط خيارات التصويت بتقديمات NextVoice القابلة للتعرف ولا تُنشر بما يكشف التفضيلات الفردية. افصل التحقق من أهلية المشارك عن بيانات الاقتراع السري عند اللزوم.

حقول الحدث المقترحة: `event_id` و`mode` (تشاور / معلومات / تصويت ملزم أو غير ملزم حسب الحالة)، مجموعة الأسئلة/الإصدار، المجموعة المحددة وسلطة تقرير الأهلية، الوصول/الموافقة/الأساس القانوني، أوقات الفتح والإغلاق، العد وطريقة التحقق، حدود المشاركة، الاعتراضات، قيود النشر ومراجع النتائج.

قد يساعد الذكاء الاصطناعي في اللغة الميسرة والملخصات المجمعة ومراجعة الحالات الشاذة وجودة الأسئلة؛ **تحدد السلطات البشرية الأسئلة وتعتمد قواعد القرار وتتحقق من النتائج**. لا يختار الذكاء الاصطناعي الناخبين أو يتخذ قرارات مؤسسية ملزمة استقلالًا.

## الهندسة المعمارية والحالة الحالية

تندرج هنا الواجهات والتكاملات الخاصة بالتطبيق. يجب أن تبقى مكونات Core المشتركة مفتوحة المصدر ذات إصدارات مستقلة ويشار إليها عبر [دليل Core](https://github.com/human-centered-computing/nextlife-framework/blob/main/Core/README.md).

يضم مستودع NextLife الشخصي [مساحة تطبيق NextVote القائمة](https://github.com/muratdelen/NextLife/tree/main/apps/NextVote) المتاحة للمراجعة لاحقًا. **لم يُنسخ كودها هنا وهذه الأنماط الجديدة متطلبات مقترحة وليست ميزات منفذة متحققًا منها.** راجع التبعيات والحقوق والتراخيص والخصوصية والأسرار قبل الترحيل.

[خوارزمية الأدلة في NextResult](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/EVALUATION_ALGORITHM.md) · [الحوكمة التشاركية في NextAgora](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextAgora/discussions/participatory-governance/README.md)
