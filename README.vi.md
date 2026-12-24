# Lý thuyết trò chơi cho hạ tầng AI dùng chung

[English](README.md) · [Français](README.fr.md) · [Nederlands](README.nl.md) · **Tiếng Việt**

[Kim Phuc Tran](https://sites.google.com/view/kim-phuc-tran) · ENSAIT, Université de Lille · GEMTEX

Hai tổ chức cùng hưởng lợi từ hệ thống đánh giá AI tốt hơn nhưng mỗi bên tự trả chi phí nhân sự. Mỗi bên sẽ đóng góp bao nhiêu? Thí nghiệm thứ hai xét khi nào phần thưởng có thể duy trì hợp tác.

[Mở phòng thí nghiệm](https://kimphuctran.github.io/ai-game-theory-lab/?lang=vi) · [Trò chơi phối hợp](https://kimphuctran.github.io/ai-game-theory-lab/?lang=vi#coordination) · [Mô hình Python](game_theory.py)

[![Giao diện](preview.png)](https://kimphuctran.github.io/ai-game-theory-lab/?lang=vi)

## 1. Ai trả chi phí cho tài nguyên chung?

Với hai tổ chức giống nhau và chi phí phối hợp bằng 0, mỗi bên đóng góp 0,5 đơn vị tại cân bằng Nash. Không bên nào có lợi khi đơn phương thay đổi. Người lập kế hoạch tối đa hóa tổng lợi ích sẽ yêu cầu khoảng 0,781 đơn vị mỗi bên. Tổng đầu tư tăng 56,2% còn phúc lợi tăng 11,9% do nỗ lực tăng thêm cũng có chi phí. Thay đổi $\delta$ rồi so sánh hai mức chênh lệch.

| $\delta$ | Tổng tại Nash | Tổng theo kế hoạch | Phúc lợi tại Nash | Phúc lợi theo kế hoạch |
|---:|---:|---:|---:|---:|
| 0.00 | 1.00000 | 1.56155 | 1.13629 | 1.27162 |
| 0.05 | 0.92972 | 1.35743 | 1.05833 | 1.15490 |
| 0.20 | 0.80093 | 1.07811 | 0.91245 | 0.96638 |
| 1.00 | 0.55927 | 0.68154 | 0.63158 | 0.64810 |

[Bảng 13, phiên bản 3, §7.3](https://arxiv.org/html/2606.00729v3#S7.SS3) · $n=2$, $A=d=\theta_i=c_i=1$.

Mỗi tổ chức đóng góp $x_i\geq 0$. Với tổng nỗ lực $X=\sum_i x_i$, lợi ích của tổ chức là

$$
U_i=\theta_i f(X)-\frac{c_i x_i^2}{2},\qquad
f(X)=\log\left(1+\frac{AX}{d+\delta X^2}\right).
$$

$A$ là năng suất, $d=D_0+\epsilon$ là mức cơ sở ở mẫu số và $\delta X^2$ là gánh nặng phối hợp. Các hệ số $\theta_i$ và $c_i$ lần lượt điều chỉnh lợi ích và chi phí nỗ lực.

- Nash · $x_i=(\theta_i/c_i)f'(X)$
- Người lập kế hoạch · $x_i=(\sum_j\theta_j/c_i)f'(X)$

Hai thuật toán cộng các đóng góp rồi dùng phép chia đôi trên khoảng lợi ích tăng. Tại $\delta=0$, tổng chính xác là $1$ và $(\sqrt{17}-1)/2$.

## 2. Khi nào hợp tác ổn định?

[Thí nghiệm thứ hai](https://kimphuctran.github.io/ai-game-theory-lab/?lang=vi#coordination). Mỗi tổ chức chọn phối hợp (C) hoặc hoạt động riêng (F). Số thứ nhất là lợi ích của bên chọn hàng.

| Hàng | Cột C | Cột F |
|---|---:|---:|
| C | (3, 3) | (0, 4) |
| F | (4, 0) | (1, 1) |

Trong [trò chơi ban đầu, v2, §5.2, phương trình (59)](https://arxiv.org/pdf/2606.00729v2), F luôn cho thêm một điểm. Cả hai cùng chọn F dù CC mang lại ba điểm mỗi bên. Thí nghiệm cộng $g$ cho bên chọn C và cộng thêm $m$ cho mỗi bên nếu cả hai cùng chọn C.

- $g=0.4$, $m=1.2$. CC và FF ổn định. Cân bằng thứ ba có xác suất hợp tác $(1-g)/m=0.5$.
- $g=1$, $m=0$. Mọi cặp xác suất hợp tác đều tạo thành cân bằng.
- $g>1$. Cả hai đều ưu tiên tuyệt đối C.

Hai mô hình minh họa dùng lợi ích không có đơn vị. Muốn đánh giá giá trị xã hội của phần thưởng cần tính cả chi phí tài trợ và quản lý.

## Chạy trên máy

Tải [kho mã](https://github.com/kimphuctran/ai-game-theory-lab) và mở `index.html`, giữ `model.js`, `lab.js` và `lab.css` cùng thư mục. Dùng Python 3 và Node.js từ phiên bản 18 tại thư mục gốc.

```sh
python game_theory.py
python game_theory.py --delta 0.2 --g 0.4 --m 1.2 --json
python game_theory.py --n 3 --theta 1,2,3 --c 2,1,1 --csv > results.csv
```

Lệnh cuối mô phỏng ba tổ chức khác nhau. Trình duyệt dùng hai tổ chức giống nhau cho bài toán đầu tư. Trò chơi phối hợp có hai người chơi.

```sh
python -m unittest -v test_game_theory.py
node --test model.test.js
python verify_models.py
```

[Đối chiếu kết quả](verify_models.py) trên 720 trường hợp đầu tư và 961 trò chơi phối hợp, gồm cân bằng thuần và xác suất hỗn hợp.

- Kim Phuc Tran. [AI Sovereignty as National Learning Capacity: A Human-Centered Learning Mechanics Viewpoint on France, the United States, and China](https://arxiv.org/abs/2606.00729v2). arXiv:2606.00729v2, §§5.1–5.2.
- Kim Phuc Tran. [Who Can Change Course? An Integrative Review of AI Sovereignty and Collective Learning Capacity](https://arxiv.org/abs/2606.00729v3). arXiv:2606.00729v3, §§5.1–5.2, 7.3.
